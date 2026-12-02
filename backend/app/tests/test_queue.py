from decimal import Decimal

from fastapi.testclient import TestClient

from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.database.seed import seed_stations_and_chargers
from app.database.session import get_session_factory


def test_queue_join_duplicate_prevention_cancel_and_automatic_call(
    client: TestClient,
) -> None:
    factory = get_session_factory()
    with factory() as db:
        seed_stations_and_chargers(db)

    # Register 3 owners with verified CCS2 vehicles
    tokens: list[str] = []
    vehicle_ids: list[str] = []

    for idx in range(3):
        reg = client.post(
            "/api/v1/auth/register",
            json={
                "full_name": f"Queue User {idx}",
                "email": f"q{idx}@example.com",
                "password": "Strong1!Password",
            },
        ).json()
        tokens.append(reg["access_token"])
        with factory() as db:
            v = Vehicle(
                owner_user_id=reg["user"]["id"],
                manufacturer="Tata",
                model="Punch.ev",
                registration_number=f"MH 12 Q00{idx} 100{idx}",
                vehicle_type="Electric SUV",
                year_of_manufacture=2025,
                battery_capacity_kwh=Decimal("35.00"),
                connector_type="CCS2",
                max_charging_power_kw=Decimal("50.00"),
                owner_name=f"Queue User {idx}",
                ownership_type="Self-owned",
                verification_status=VehicleVerificationStatus.VERIFIED,
            )
            db.add(v)
            db.commit()
            db.refresh(v)
            vehicle_ids.append(v.id)

    # User 0 occupies the only AVAILABLE CCS2 charger at STN-GUR-001 (GUR-001-C1; C2 is already OCCUPIED)
    sess_resp = client.post(
        "/api/v1/sessions",
        headers={"Authorization": f"Bearer {tokens[0]}"},
        json={
            "vehicle_id": vehicle_ids[0],
            "station_id": "STN-GUR-001",
            "charger_id": "GUR-001-C1",
            "start_immediately": True,
        },
    )
    assert sess_resp.status_code == 201
    session_id = sess_resp.json()["id"]

    # User 1 and User 2 join queue for DC CCS2 at STN-GUR-001
    q1 = client.post(
        "/api/v1/queue",
        headers={"Authorization": f"Bearer {tokens[1]}"},
        json={
            "station_id": "STN-GUR-001",
            "vehicle_id": vehicle_ids[1],
            "preferred_charger_type": "DC",
        },
    )
    assert q1.status_code == 201
    assert q1.json()["status"] == "WAITING"
    assert q1.json()["position"] == 1

    # Duplicate queue entry by User 1 rejected
    dup_q1 = client.post(
        "/api/v1/queue",
        headers={"Authorization": f"Bearer {tokens[1]}"},
        json={
            "station_id": "STN-GUR-001",
            "vehicle_id": vehicle_ids[1],
            "preferred_charger_type": "DC",
        },
    )
    assert dup_q1.status_code == 409

    q2 = client.post(
        "/api/v1/queue",
        headers={"Authorization": f"Bearer {tokens[2]}"},
        json={
            "station_id": "STN-GUR-001",
            "vehicle_id": vehicle_ids[2],
            "preferred_charger_type": "DC",
        },
    )
    assert q2.status_code == 201
    assert q2.json()["status"] == "WAITING"
    assert q2.json()["position"] == 2

    # User 1 cancels -> User 2 compacts to position 1
    cancel_q1 = client.post(
        f"/api/v1/queue/{q1.json()['id']}/cancel",
        headers={"Authorization": f"Bearer {tokens[1]}"},
    )
    assert cancel_q1.status_code == 200
    assert cancel_q1.json()["status"] == "CANCELLED"

    station_q = client.get(
        "/api/v1/queue/stations/STN-GUR-001",
        headers={"Authorization": f"Bearer {tokens[2]}"},
    ).json()
    assert len(station_q) == 1
    assert station_q[0]["id"] == q2.json()["id"]
    assert station_q[0]["position"] == 1

    # User 0 completes session -> GUR-001-C1 frees -> User 2 is automatically CALLED
    complete = client.post(
        f"/api/v1/sessions/{session_id}/complete",
        headers={"Authorization": f"Bearer {tokens[0]}"},
    )
    assert complete.status_code == 200

    user2_q = client.get(
        "/api/v1/queue",
        headers={"Authorization": f"Bearer {tokens[2]}"},
    ).json()
    assert user2_q[0]["status"] == "CALLED"

    # User 2 converts CALLED entry into an ACTIVE session
    start_from_q = client.post(
        f"/api/v1/queue/{q2.json()['id']}/start-session",
        headers={"Authorization": f"Bearer {tokens[2]}"},
    )
    assert start_from_q.status_code == 201
    assert start_from_q.json()["status"] == "ACTIVE"

    user2_q_after = client.get(
        "/api/v1/queue",
        headers={"Authorization": f"Bearer {tokens[2]}"},
    ).json()
    assert user2_q_after[0]["status"] == "SERVED"

