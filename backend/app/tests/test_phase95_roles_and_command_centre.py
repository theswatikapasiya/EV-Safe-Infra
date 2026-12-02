from decimal import Decimal

from fastapi.testclient import TestClient

from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.database.seed import (
    seed_demo_accounts_and_vehicles,
    seed_stations_and_chargers,
)
from app.database.session import get_session_factory
from app.main import create_app


def _login(client: TestClient, email: str, password: str) -> dict:
    resp = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password},
    )
    assert resp.status_code == 200
    return resp.json()


def test_role_routing_isolation_operator_station_scoping_and_audit_logs(
    client: TestClient,
) -> None:
    factory = get_session_factory()
    with factory() as db:
        seed_stations_and_chargers(db)
        seed_demo_accounts_and_vehicles(db)

    # Registration ignores any client-supplied role escalation attempt
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Escalation Attempt",
            "email": "attacker@example.com",
            "password": "Strong1!Password",
            "role": "ADMIN",
        },
    )
    assert reg.status_code == 201
    assert reg.json()["user"]["role"] == "EV_OWNER"

    owner_login = _login(client, "owner@evsafeinfra.dev", "DemoOwner1!")
    operator_login = _login(client, "operator@evsafeinfra.dev", "DemoOperator1!")
    admin_login = _login(client, "admin@evsafeinfra.dev", "DemoAdmin1!")

    assert owner_login["user"]["role"] == "EV_OWNER"
    assert operator_login["user"]["role"] == "STATION_OPERATOR"
    assert admin_login["user"]["role"] == "ADMIN"

    owner_headers = {"Authorization": f"Bearer {owner_login['access_token']}"}
    op_headers = {"Authorization": f"Bearer {operator_login['access_token']}"}
    admin_headers = {"Authorization": f"Bearer {admin_login['access_token']}"}

    # Unauthenticated blocked from Operator, Admin, and Attack Lab APIs
    for path in (
        "/api/v1/operator/overview",
        "/api/v1/admin/overview",
        "/api/v1/admin/security/attack-lab/status",
    ):
        assert client.get(path).status_code == 401

    # EV_OWNER blocked from Operator, Admin, and Attack Lab APIs
    for path in (
        "/api/v1/operator/overview",
        "/api/v1/operator/stations",
        "/api/v1/admin/overview",
        "/api/v1/admin/users",
        "/api/v1/admin/security/attack-lab/status",
    ):
        assert client.get(path, headers=owner_headers).status_code == 403

    # STATION_OPERATOR blocked from Admin & Attack Lab APIs
    for path in (
        "/api/v1/admin/overview",
        "/api/v1/admin/users",
        "/api/v1/admin/audit-logs",
        "/api/v1/admin/system-health",
        "/api/v1/admin/security/attack-lab/status",
        "/api/v1/admin/security/attack-lab/categories",
    ):
        assert client.get(path, headers=op_headers).status_code == 403

    # STATION_OPERATOR sees ONLY assigned stations (STN-GUR-001, STN-MUM-005)
    op_stations = client.get("/api/v1/operator/stations", headers=op_headers)
    assert op_stations.status_code == 200
    assigned_ids = {s["id"] for s in op_stations.json()}
    assert assigned_ids == {"STN-GUR-001", "STN-MUM-005"}

    # STATION_OPERATOR cannot inspect unassigned station STN-DEL-003 -> 403
    unassigned_detail = client.get(
        "/api/v1/operator/stations/STN-DEL-003", headers=op_headers
    )
    assert unassigned_detail.status_code == 403

    # STATION_OPERATOR cannot modify unassigned charger DEL-003-C1 -> 403
    unassigned_charger = client.patch(
        "/api/v1/operator/chargers/DEL-003-C1/status",
        headers=op_headers,
        json={"status": "MAINTENANCE"},
    )
    assert unassigned_charger.status_code == 403

    # STATION_OPERATOR cannot manually set charger to OCCUPIED -> 409
    invalid_occupied = client.patch(
        "/api/v1/operator/chargers/GUR-001-C1/status",
        headers=op_headers,
        json={"status": "OCCUPIED"},
    )
    assert invalid_occupied.status_code == 409

    # STATION_OPERATOR can set assigned charger GUR-001-C1 -> MAINTENANCE -> AVAILABLE
    assert (
        client.patch(
            "/api/v1/operator/chargers/GUR-001-C1/status",
            headers=op_headers,
            json={"status": "MAINTENANCE"},
        ).status_code
        == 200
    )
    assert (
        client.patch(
            "/api/v1/operator/chargers/GUR-001-C1/status",
            headers=op_headers,
            json={"status": "AVAILABLE"},
        ).status_code
        == 200
    )

    # Create active session at unassigned STN-DEL-003 and verify operator cannot inspect it
    with factory() as db:
        veh = Vehicle(
            owner_user_id=owner_login["user"]["id"],
            manufacturer="Hyundai",
            model="Ioniq 5",
            registration_number="DL 04 EV 2026",
            vehicle_type="Electric SUV",
            year_of_manufacture=2025,
            battery_capacity_kwh=Decimal("72.60"),
            connector_type="CCS2",
            max_charging_power_kw=Decimal("150.00"),
            owner_name="Demo EV Owner",
            ownership_type="Self-owned",
            verification_status=VehicleVerificationStatus.VERIFIED,
        )
        db.add(veh)
        db.commit()
        db.refresh(veh)
        veh_id = veh.id

    del_session = client.post(
        "/api/v1/sessions",
        headers=owner_headers,
        json={
            "vehicle_id": veh_id,
            "station_id": "STN-DEL-003",
            "charger_id": "DEL-003-C1",
            "start_immediately": True,
        },
    )
    assert del_session.status_code == 201
    del_session_id = del_session.json()["id"]

    # Operator blocked from unassigned station session
    assert (
        client.get(
            f"/api/v1/operator/sessions/{del_session_id}", headers=op_headers
        ).status_code
        == 403
    )

    # Operator cannot modify a charger on assigned station while held by an active session
    owner_vehicles = client.get("/api/v1/vehicles", headers=owner_headers).json()
    verified_v = next(
        v for v in owner_vehicles if v["verification_status"] == "VERIFIED" and v["id"] != veh_id
    )
    gur_session = client.post(
        "/api/v1/sessions",
        headers=owner_headers,
        json={
            "vehicle_id": verified_v["id"],
            "station_id": "STN-GUR-001",
            "charger_id": "GUR-001-C1",
            "start_immediately": True,
        },
    )
    assert gur_session.status_code == 201
    assert (
        client.patch(
            "/api/v1/operator/chargers/GUR-001-C1/status",
            headers=op_headers,
            json={"status": "OFFLINE"},
        ).status_code
        == 409
    )

    # Operator overview & maintenance reflect live DB state
    op_overview = client.get("/api/v1/operator/overview", headers=op_headers)
    assert op_overview.status_code == 200
    assert op_overview.json()["station_summary"]["assigned_stations"] == 2
    assert op_overview.json()["charging_operations"]["active_sessions"] == 1

    # ADMIN self-protection safeguards
    admin_id = admin_login["user"]["id"]
    assert (
        client.patch(
            f"/api/v1/admin/users/{admin_id}/role",
            headers=admin_headers,
            json={"role": "EV_OWNER"},
        ).status_code
        == 409
    )
    assert (
        client.patch(
            f"/api/v1/admin/users/{admin_id}/status",
            headers=admin_headers,
            json={"account_status": "SUSPENDED"},
        ).status_code
        == 409
    )

    # ADMIN can assign operator to STN-DEL-003 then remove assignment
    op_id = operator_login["user"]["id"]
    assign_resp = client.post(
        "/api/v1/admin/stations/STN-DEL-003/assignments",
        headers=admin_headers,
        json={"operator_user_id": op_id},
    )
    assert assign_resp.status_code == 201

    # Assigning EV_OWNER rejected with 400
    assert (
        client.post(
            "/api/v1/admin/stations/STN-DEL-003/assignments",
            headers=admin_headers,
            json={"operator_user_id": owner_login["user"]["id"]},
        ).status_code
        == 400
    )

    # Operator now sees STN-DEL-003
    assert len(client.get("/api/v1/operator/stations", headers=op_headers).json()) == 3

    # Remove assignment
    assert (
        client.delete(
            f"/api/v1/admin/stations/STN-DEL-003/assignments/{op_id}",
            headers=admin_headers,
        ).status_code
        == 204
    )

    # ADMIN Attack Lab & System Health (no secrets exposed)
    lab = client.get(
        "/api/v1/admin/security/attack-lab/status", headers=admin_headers
    )
    assert lab.status_code == 200
    lab_data = lab.json()
    assert lab_data["environment_designation"] == "LOCAL AUTHORIZED TEST ENVIRONMENT"
    assert lab_data["tests_executed"] is False
    assert lab_data["total_categories"] == 10
    assert all(c["status"] == "NOT TESTED" for c in lab_data["categories"])

    health = client.get("/api/v1/admin/system-health", headers=admin_headers)
    assert health.status_code == 200
    health_text = health.text.lower()
    assert "password" not in health_text
    assert "sqlite" not in health_text
    assert "secret" not in health_text

    # Audit logs recorded denials and privileged actions
    audit_logs = client.get("/api/v1/admin/audit-logs", headers=admin_headers)
    assert audit_logs.status_code == 200
    actions = {entry["action"] for entry in audit_logs.json()}
    assert "AUTH_LOGIN_SUCCESS" in actions
    assert "CHARGER_STATUS_UPDATED" in actions
    assert "AUTHZ_STATION_ACCESS_DENIED" in actions
    assert "AUTHZ_SESSION_ACCESS_DENIED" in actions
    assert "OPERATOR_STATION_ASSIGNED" in actions


def test_openapi_schema_includes_operator_and_admin_routes() -> None:
    schema = create_app().openapi()
    paths = set(schema["paths"].keys())
    required = {
        "/api/v1/operator/overview",
        "/api/v1/operator/stations",
        "/api/v1/operator/stations/{station_id}",
        "/api/v1/operator/chargers",
        "/api/v1/operator/chargers/{charger_id}/status",
        "/api/v1/operator/sessions",
        "/api/v1/operator/queue",
        "/api/v1/operator/maintenance",
        "/api/v1/operator/activity",
        "/api/v1/admin/overview",
        "/api/v1/admin/users",
        "/api/v1/admin/stations",
        "/api/v1/admin/chargers",
        "/api/v1/admin/sessions",
        "/api/v1/admin/audit-logs",
        "/api/v1/admin/system-health",
        "/api/v1/admin/security/overview",
        "/api/v1/admin/security/attack-lab/status",
        "/api/v1/admin/security/attack-lab/categories",
    }
    assert not (required - paths), f"Missing Phase 9.5 routes: {required - paths}"

