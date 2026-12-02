from fastapi.testclient import TestClient

from app.core.security import hash_password
from app.database.models.station import OperatorStationAssignment
from app.database.models.user import User, UserRole
from app.database.seed import seed_stations_and_chargers
from app.database.session import get_session_factory


def test_stations_listing_filtering_compatibility_and_operator_rbac(
    client: TestClient,
) -> None:
    factory = get_session_factory()
    with factory() as db:
        seeded = seed_stations_and_chargers(db)
        assert seeded == 15
        # Verify idempotency
        assert seed_stations_and_chargers(db) == 0

        operator = User(
            full_name="Op Gurgaon",
            email="op.gur@example.com",
            password_hash=hash_password("Strong1!Password"),
            role=UserRole.STATION_OPERATOR,
        )
        db.add(operator)
        db.flush()
        db.add(
            OperatorStationAssignment(
                operator_user_id=operator.id,
                station_id="STN-GUR-001",
            )
        )
        db.commit()

    owner_token = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Station Browser",
            "email": "browser@example.com",
            "password": "Strong1!Password",
        },
    ).json()["access_token"]

    op_token = client.post(
        "/api/v1/auth/login",
        json={"email": "op.gur@example.com", "password": "Strong1!Password"},
    ).json()["access_token"]

    # Create a CHAdeMO vehicle to test compatibility filter
    veh = client.post(
        "/api/v1/vehicles",
        headers={"Authorization": f"Bearer {owner_token}"},
        json={
            "manufacturer": "Other",
            "model": "Nissan Leaf Demo",
            "registration_number": "DL 01 EV 1111",
            "vehicle_type": "Electric Car",
            "year_of_manufacture": 2023,
            "battery_capacity_kwh": "40.00",
            "connector_type": "CHAdeMO",
            "max_charging_power_kw": "50.00",
            "owner_name": "Station Browser",
            "ownership_type": "Self-owned",
        },
    ).json()

    all_stations = client.get(
        "/api/v1/stations",
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert all_stations.status_code == 200
    assert len(all_stations.json()) == 15

    mumbai = client.get(
        "/api/v1/stations",
        params={"city": "Mumbai"},
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert mumbai.status_code == 200
    assert len(mumbai.json()) == 3

    high_power = client.get(
        "/api/v1/stations",
        params={"min_power_kw": 100},
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert high_power.status_code == 200
    assert len(high_power.json()) == 4

    compat_only = client.get(
        "/api/v1/stations",
        params={"vehicle_id": veh["id"], "compatible_only": True},
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert compat_only.status_code == 200
    assert len(compat_only.json()) == 2
    assert all(
        s["compatibility"]["status"] == "compatible"
        and s["compatibility"]["vehicle_verified"] is False
        for s in compat_only.json()
    )

    detail = client.get(
        "/api/v1/stations/STN-MUM-005",
        headers={"Authorization": f"Bearer {owner_token}"},
    )
    assert detail.status_code == 200
    assert len(detail.json()["chargers"]) == 3

    # Operator RBAC: allowed on assigned STN-GUR-001, forbidden on STN-MUM-005
    assert (
        client.patch(
            "/api/v1/stations/STN-GUR-001/chargers/GUR-001-C1/status",
            headers={"Authorization": f"Bearer {op_token}"},
            json={"status": "MAINTENANCE"},
        ).status_code
        == 200
    )
    assert (
        client.patch(
            "/api/v1/stations/STN-MUM-005/chargers/MUM-005-C1/status",
            headers={"Authorization": f"Bearer {op_token}"},
            json={"status": "MAINTENANCE"},
        ).status_code
        == 403
    )
    # EV_OWNER forbidden from managing chargers
    assert (
        client.patch(
            "/api/v1/stations/STN-GUR-001/chargers/GUR-001-C1/status",
            headers={"Authorization": f"Bearer {owner_token}"},
            json={"status": "AVAILABLE"},
        ).status_code
        == 403
    )

