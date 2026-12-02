from decimal import Decimal

from fastapi.testclient import TestClient

from app.core.security import hash_password
from app.database.models.user import User, UserRole
from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.database.seed import seed_stations_and_chargers
from app.database.session import get_session_factory


def _setup_owner_and_vehicles(client: TestClient) -> dict[str, str]:
    factory = get_session_factory()
    with factory() as db:
        seed_stations_and_chargers(db)

    reg_a = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Session Owner A",
            "email": "sessiona@example.com",
            "password": "Strong1!Password",
        },
    ).json()
    reg_b = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Session Owner B",
            "email": "sessionb@example.com",
            "password": "Strong1!Password",
        },
    ).json()

    user_a_id = reg_a["user"]["id"]
    with factory() as db:
        verified_ccs2 = Vehicle(
            owner_user_id=user_a_id,
            manufacturer="Tata",
            model="Nexon.ev",
            registration_number="MH 12 EV 1001",
            vehicle_type="Electric SUV",
            year_of_manufacture=2025,
            battery_capacity_kwh=Decimal("45.00"),
            connector_type="CCS2",
            max_charging_power_kw=Decimal("50.00"),
            owner_name="Session Owner A",
            ownership_type="Self-owned",
            verification_status=VehicleVerificationStatus.VERIFIED,
        )
        unverified_ccs2 = Vehicle(
            owner_user_id=user_a_id,
            manufacturer="MG",
            model="ZS EV",
            registration_number="MH 12 EV 1002",
            vehicle_type="Electric SUV",
            year_of_manufacture=2024,
            battery_capacity_kwh=Decimal("50.00"),
            connector_type="CCS2",
            max_charging_power_kw=Decimal("76.00"),
            owner_name="Session Owner A",
            ownership_type="Self-owned",
            verification_status=VehicleVerificationStatus.SUBMITTED,
        )
        chademo_verified = Vehicle(
            owner_user_id=user_a_id,
            manufacturer="Other",
            model="Leaf Demo",
            registration_number="MH 12 EV 1003",
            vehicle_type="Electric Car",
            year_of_manufacture=2023,
            battery_capacity_kwh=Decimal("40.00"),
            connector_type="CHAdeMO",
            max_charging_power_kw=Decimal("50.00"),
            owner_name="Session Owner A",
            ownership_type="Self-owned",
            verification_status=VehicleVerificationStatus.VERIFIED,
        )
        db.add_all([verified_ccs2, unverified_ccs2, chademo_verified])
        db.commit()
        db.refresh(verified_ccs2)
        db.refresh(unverified_ccs2)
        db.refresh(chademo_verified)

        return {
            "token_a": reg_a["access_token"],
            "token_b": reg_b["access_token"],
            "verified_ccs2": verified_ccs2.id,
            "unverified_ccs2": unverified_ccs2.id,
            "chademo_verified": chademo_verified.id,
        }


def test_session_authorization_guards_and_invalid_transitions(
    client: TestClient,
) -> None:
    ctx = _setup_owner_and_vehicles(client)
    headers_a = {"Authorization": f"Bearer {ctx['token_a']}"}
    headers_b = {"Authorization": f"Bearer {ctx['token_b']}"}

    # Unverified vehicle rejected
    assert (
        client.post(
            "/api/v1/sessions",
            headers=headers_a,
            json={
                "vehicle_id": ctx["unverified_ccs2"],
                "station_id": "STN-GUR-001",
                "charger_id": "GUR-001-C1",
            },
        ).status_code
        == 400
    )

    # Incompatible connector rejected (CHAdeMO vehicle on CCS2 charger)
    assert (
        client.post(
            "/api/v1/sessions",
            headers=headers_a,
            json={
                "vehicle_id": ctx["chademo_verified"],
                "station_id": "STN-GUR-001",
                "charger_id": "GUR-001-C1",
            },
        ).status_code
        == 400
    )

    # Offline station/charger rejected
    assert (
        client.post(
            "/api/v1/sessions",
            headers=headers_a,
            json={
                "vehicle_id": ctx["verified_ccs2"],
                "station_id": "STN-PUN-012",
                "charger_id": "PUN-012-C1",
            },
        ).status_code
        == 409
    )

    # Occupied charger rejected
    assert (
        client.post(
            "/api/v1/sessions",
            headers=headers_a,
            json={
                "vehicle_id": ctx["verified_ccs2"],
                "station_id": "STN-GUR-001",
                "charger_id": "GUR-001-C2",
            },
        ).status_code
        == 409
    )

    # Cross-user vehicle rejected
    assert (
        client.post(
            "/api/v1/sessions",
            headers=headers_b,
            json={
                "vehicle_id": ctx["verified_ccs2"],
                "station_id": "STN-GUR-001",
                "charger_id": "GUR-001-C1",
            },
        ).status_code
        == 403
    )


def test_full_session_lifecycle_simulation_decimal_billing_and_idempotency(
    client: TestClient,
) -> None:
    ctx = _setup_owner_and_vehicles(client)
    headers_a = {"Authorization": f"Bearer {ctx['token_a']}"}
    headers_b = {"Authorization": f"Bearer {ctx['token_b']}"}

    # Create session with idempotency_key
    create_resp = client.post(
        "/api/v1/sessions",
        headers=headers_a,
        json={
            "vehicle_id": ctx["verified_ccs2"],
            "station_id": "STN-GUR-001",
            "charger_id": "GUR-001-C1",
            "idempotency_key": "idem-session-1234",
        },
    )
    assert create_resp.status_code == 201
    session = create_resp.json()
    session_id = session["id"]
    assert session["status"] == "AUTHORIZED"
    assert session["rate_per_kwh"] == "22.00"
    assert session["effective_power_kw"] == "50.00"  # min(120 kW charger, 50 kW vehicle)

    # Retry with same idempotency_key returns existing session instead of duplicating
    retry_resp = client.post(
        "/api/v1/sessions",
        headers=headers_a,
        json={
            "vehicle_id": ctx["verified_ccs2"],
            "station_id": "STN-GUR-001",
            "charger_id": "GUR-001-C1",
            "idempotency_key": "idem-session-1234",
        },
    )
    assert retry_resp.status_code == 201
    assert retry_resp.json()["id"] == session_id

    # Invalid transition: cannot complete before starting
    assert (
        client.post(
            f"/api/v1/sessions/{session_id}/complete",
            headers=headers_a,
        ).status_code
        == 409
    )

    # Start -> ACTIVE
    start_resp = client.post(
        f"/api/v1/sessions/{session_id}/start",
        headers=headers_a,
    )
    assert start_resp.status_code == 200
    assert start_resp.json()["status"] == "ACTIVE"

    # Cross-user access to session rejected
    assert (
        client.get(
            f"/api/v1/sessions/{session_id}",
            headers=headers_b,
        ).status_code
        == 403
    )

    # Deterministic server simulation tick: 10s * 60 = 600s at 50 kW -> 50 * 600 / 3600 = 8.3333 kWh
    tick_resp = client.post(
        f"/api/v1/sessions/{session_id}/tick",
        headers=headers_a,
    )
    assert tick_resp.status_code == 200
    tick_data = tick_resp.json()
    assert Decimal(tick_data["energy_consumed_kwh"]) == Decimal("8.3333")
    # 8.3333 * 22.00 = 183.3326 -> 183.33 INR
    assert Decimal(tick_data["estimated_cost"]) == Decimal("183.33")

    # Pause & Resume
    assert (
        client.post(
            f"/api/v1/sessions/{session_id}/pause",
            headers=headers_a,
        ).json()["status"]
        == "PAUSED"
    )
    assert (
        client.post(
            f"/api/v1/sessions/{session_id}/resume",
            headers=headers_a,
        ).json()["status"]
        == "ACTIVE"
    )

    # Complete -> generates single SIMULATED transaction & releases charger
    complete_resp = client.post(
        f"/api/v1/sessions/{session_id}/complete",
        headers=headers_a,
    )
    assert complete_resp.status_code == 200
    completed = complete_resp.json()
    assert completed["status"] == "COMPLETED"
    assert Decimal(completed["final_cost"]) >= Decimal("183.33")

    # Cannot complete twice
    assert (
        client.post(
            f"/api/v1/sessions/{session_id}/complete",
            headers=headers_a,
        ).status_code
        == 409
    )

    # Verify billing endpoints
    tx_list = client.get("/api/v1/billing/transactions", headers=headers_a).json()
    assert len(tx_list) == 1
    assert tx_list[0]["is_simulated"] is True
    assert Decimal(tx_list[0]["total_amount_inr"]) == Decimal(completed["final_cost"])

    receipt = client.get(
        f"/api/v1/billing/sessions/{session_id}", headers=headers_a
    )
    assert receipt.status_code == 200
    assert receipt.json()["receipt_number"].startswith("RCP-")

    # Cross-user receipt blocked
    assert (
        client.get(
            f"/api/v1/billing/sessions/{session_id}", headers=headers_b
        ).status_code
        == 403
    )

    summary = client.get("/api/v1/billing/summary", headers=headers_a).json()
    assert summary["completed_count"] == 1
    assert Decimal(summary["total_spend_inr"]) == Decimal(completed["final_cost"])

    # Charger GUR-001-C1 is AVAILABLE again
    chargers = client.get(
        "/api/v1/stations/STN-GUR-001/chargers", headers=headers_a
    ).json()
    c1 = next(c for c in chargers if c["id"] == "GUR-001-C1")
    assert c1["status"] == "AVAILABLE"

