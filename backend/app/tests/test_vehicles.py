from fastapi.testclient import TestClient

from app.core.security import hash_password
from app.database.models.user import User, UserRole
from app.database.session import get_session_factory


def _register_and_get_token(client: TestClient, email: str, name: str) -> str:
    resp = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": name,
            "email": email,
            "password": "Strong1!Password",
        },
    )
    assert resp.status_code == 201
    return resp.json()["access_token"]


def test_vehicle_crud_ownership_and_verification_reset(
    client: TestClient,
) -> None:
    owner_a_token = _register_and_get_token(client, "ownera@example.com", "Owner A")
    owner_b_token = _register_and_get_token(client, "ownerb@example.com", "Owner B")

    # Create Admin directly in DB for verification review
    factory = get_session_factory()
    with factory() as db:
        admin = User(
            full_name="Admin Reviewer",
            email="adminrev@example.com",
            password_hash=hash_password("Strong1!Password"),
            role=UserRole.ADMIN,
        )
        db.add(admin)
        db.commit()

    admin_token = client.post(
        "/api/v1/auth/login",
        json={"email": "adminrev@example.com", "password": "Strong1!Password"},
    ).json()["access_token"]

    # Create draft vehicle
    create_resp = client.post(
        "/api/v1/vehicles",
        headers={"Authorization": f"Bearer {owner_a_token}"},
        json={
            "manufacturer": "Tata",
            "model": "Nexon.ev",
            "registration_number": "mh 12 ab 1234",
            "vehicle_type": "Electric SUV",
            "year_of_manufacture": 2025,
            "battery_capacity_kwh": "45.00",
            "connector_type": "CCS2",
            "max_charging_power_kw": "50.00",
            "battery_health_percent": 98,
            "owner_name": "Owner A",
            "ownership_type": "Self-owned",
            "documents_count": 1,
            "submit_immediately": False,
        },
    )
    assert create_resp.status_code == 201
    vehicle = create_resp.json()
    vehicle_id = vehicle["id"]
    assert vehicle["registration_number"] == "MH 12 AB 1234"
    assert vehicle["verification_status"] == "DRAFT"

    # Cross-user access blocked (GET, PATCH, DELETE)
    assert (
        client.get(
            f"/api/v1/vehicles/{vehicle_id}",
            headers={"Authorization": f"Bearer {owner_b_token}"},
        ).status_code
        == 403
    )
    assert (
        client.patch(
            f"/api/v1/vehicles/{vehicle_id}",
            headers={"Authorization": f"Bearer {owner_b_token}"},
            json={"model": "Hacked"},
        ).status_code
        == 403
    )
    assert (
        client.delete(
            f"/api/v1/vehicles/{vehicle_id}",
            headers={"Authorization": f"Bearer {owner_b_token}"},
        ).status_code
        == 403
    )

    # Submit draft
    submit_resp = client.post(
        f"/api/v1/vehicles/{vehicle_id}/submit",
        headers={"Authorization": f"Bearer {owner_a_token}"},
    )
    assert submit_resp.status_code == 200
    assert submit_resp.json()["verification_status"] == "SUBMITTED"

    # EV_OWNER cannot self-verify
    assert (
        client.post(
            f"/api/v1/vehicles/{vehicle_id}/review",
            headers={"Authorization": f"Bearer {owner_a_token}"},
            json={"decision": "VERIFIED"},
        ).status_code
        == 403
    )

    # Admin verifies
    review_resp = client.post(
        f"/api/v1/vehicles/{vehicle_id}/review",
        headers={"Authorization": f"Bearer {admin_token}"},
        json={"decision": "VERIFIED"},
    )
    assert review_resp.status_code == 200
    assert review_resp.json()["verification_status"] == "VERIFIED"

    # Editing critical spec resets VERIFIED back to SUBMITTED
    edit_resp = client.patch(
        f"/api/v1/vehicles/{vehicle_id}",
        headers={"Authorization": f"Bearer {owner_a_token}"},
        json={"registration_number": "MH 14 XY 9999"},
    )
    assert edit_resp.status_code == 200
    assert edit_resp.json()["verification_status"] == "SUBMITTED"

    # List returns only owner's vehicles
    list_a = client.get(
        "/api/v1/vehicles",
        headers={"Authorization": f"Bearer {owner_a_token}"},
    )
    assert list_a.status_code == 200
    assert len(list_a.json()) == 1

    # Delete
    del_resp = client.delete(
        f"/api/v1/vehicles/{vehicle_id}",
        headers={"Authorization": f"Bearer {owner_a_token}"},
    )
    assert del_resp.status_code == 204
    assert (
        client.get(
            f"/api/v1/vehicles/{vehicle_id}",
            headers={"Authorization": f"Bearer {owner_a_token}"},
        ).status_code
        == 404
    )

