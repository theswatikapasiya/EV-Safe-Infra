from decimal import Decimal

from fastapi.testclient import TestClient

from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.database.seed import (
    seed_demo_accounts_and_vehicles,
    seed_stations_and_chargers,
)
from app.database.session import get_session_factory
from app.main import create_app


def _login(client: TestClient, email: str, password: str) -> str:
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    assert resp.status_code == 200
    return resp.json()["access_token"]


def test_seed_idempotency_double_booking_and_operator_queue_scope(
    client: TestClient,
) -> None:
    factory = get_session_factory()
    with factory() as db:
        seed_stations_and_chargers(db)
        seed_demo_accounts_and_vehicles(db)
        # Second call must remain idempotent
        seed_stations_and_chargers(db)
        seed_demo_accounts_and_vehicles(db)

    owner_token = _login(client, "owner@evsafeinfra.dev", "DemoOwner1!")
    operator_token = _login(client, "operator@evsafeinfra.dev", "DemoOperator1!")

    # Register a second owner with a verified CCS2 vehicle
    reg2 = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Second Integrity Owner",
            "email": "integrity2@example.com",
            "password": "Strong1!Password",
        },
    )
    assert reg2.status_code == 201
    owner2_token = reg2.json()["access_token"]

    with factory() as db:
        v2 = Vehicle(
            owner_user_id=reg2.json()["user"]["id"],
            manufacturer="BYD",
            model="Atto 3",
            registration_number="MH 12 INT 9001",
            vehicle_type="Electric SUV",
            year_of_manufacture=2025,
            battery_capacity_kwh=Decimal("60.48"),
            connector_type="CCS2",
            max_charging_power_kw=Decimal("80.00"),
            owner_name="Second Integrity Owner",
            ownership_type="Self-owned",
            verification_status=VehicleVerificationStatus.VERIFIED,
        )
        db.add(v2)
        db.commit()
        db.refresh(v2)
        v2_id = v2.id

    owner_vehicles = client.get(
        "/api/v1/vehicles",
        headers={"Authorization": f"Bearer {owner_token}"},
    ).json()
    verified_v1_id = next(
        v["id"] for v in owner_vehicles if v["verification_status"] == "VERIFIED"
    )

    # Owner 1 claims GUR-001-C1
    s1 = client.post(
        "/api/v1/sessions",
        headers={"Authorization": f"Bearer {owner_token}"},
        json={
            "vehicle_id": verified_v1_id,
            "station_id": "STN-GUR-001",
            "charger_id": "GUR-001-C1",
            "start_immediately": True,
        },
    )
    assert s1.status_code == 201

    # Owner 2 attempting to claim the same occupied charger must fail cleanly with 409
    s2_conflict = client.post(
        "/api/v1/sessions",
        headers={"Authorization": f"Bearer {owner2_token}"},
        json={
            "vehicle_id": v2_id,
            "station_id": "STN-GUR-001",
            "charger_id": "GUR-001-C1",
            "start_immediately": True,
        },
    )
    assert s2_conflict.status_code == 409

    # Owner 1 attempting a concurrent session on another station/charger with same vehicle fails (409)
    s1_dup_vehicle = client.post(
        "/api/v1/sessions",
        headers={"Authorization": f"Bearer {owner_token}"},
        json={
            "vehicle_id": verified_v1_id,
            "station_id": "STN-DEL-003",
            "charger_id": "DEL-003-C1",
            "start_immediately": True,
        },
    )
    assert s1_dup_vehicle.status_code == 409

    # Owner 2 joins STN-GUR-001 queue
    q_join = client.post(
        "/api/v1/queue",
        headers={"Authorization": f"Bearer {owner2_token}"},
        json={
            "station_id": "STN-GUR-001",
            "vehicle_id": v2_id,
            "preferred_charger_type": "DC",
        },
    )
    assert q_join.status_code == 201

    # EV Owner cannot advance queue -> 403
    assert (
        client.post(
            "/api/v1/queue/stations/STN-GUR-001/advance",
            headers={"Authorization": f"Bearer {owner_token}"},
        ).status_code
        == 403
    )

    # Assigned STATION_OPERATOR cannot advance unassigned station STN-GUR-002 -> 403
    assert (
        client.post(
            "/api/v1/queue/stations/STN-GUR-002/advance",
            headers={"Authorization": f"Bearer {operator_token}"},
        ).status_code
        == 403
    )

    # Assigned STATION_OPERATOR advancing while all matching DC CCS2 chargers are occupied yields None
    adv_busy = client.post(
        "/api/v1/queue/stations/STN-GUR-001/advance",
        headers={"Authorization": f"Bearer {operator_token}"},
    )
    assert adv_busy.status_code == 200
    assert adv_busy.json() is None

    # Assigned operator marks GUR-001-C2 AVAILABLE, then advances queue -> CALLED
    patch_resp = client.patch(
        "/api/v1/stations/STN-GUR-001/chargers/GUR-001-C2/status",
        headers={"Authorization": f"Bearer {operator_token}"},
        json={"status": "AVAILABLE"},
    )
    assert patch_resp.status_code == 200

    adv_resp = client.post(
        "/api/v1/queue/stations/STN-GUR-001/advance",
        headers={"Authorization": f"Bearer {operator_token}"},
    )
    assert adv_resp.status_code == 200
    assert adv_resp.json()["status"] == "CALLED"


def test_openapi_schema_contains_phase9_endpoints() -> None:
    app = create_app()
    schema = app.openapi()
    paths = set(schema["paths"].keys())
    expected = {
        "/health",
        "/api/v1/auth/register",
        "/api/v1/auth/login",
        "/api/v1/auth/me",
        "/api/v1/auth/logout",
        "/api/v1/vehicles",
        "/api/v1/stations",
        "/api/v1/sessions",
        "/api/v1/queue",
        "/api/v1/billing/transactions",
        "/api/v1/billing/receipts",
        "/api/v1/billing/summary",
    }
    missing = expected - paths
    assert not missing, f"Missing expected OpenAPI routes: {missing}"
