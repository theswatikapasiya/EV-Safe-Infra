from datetime import timedelta

import jwt
from fastapi import APIRouter, Depends
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.core.rbac import Permission, role_has_permission
from app.core.security import create_access_token, hash_password
from app.database.models.user import AccountStatus, User, UserRole
from app.database.session import get_session_factory
from app.main import create_app
from app.modules.auth.dependencies import require_permission, require_roles


def test_register_login_me_and_logout_lifecycle(client: TestClient) -> None:
    register_resp = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Alex Driver",
            "email": "Alex.Driver@example.com",
            "password": "Strong1!Password",
        },
    )
    assert register_resp.status_code == 201
    reg_data = register_resp.json()
    assert reg_data["token_type"] == "bearer"
    assert reg_data["user"]["email"] == "alex.driver@example.com"
    assert reg_data["user"]["role"] == "EV_OWNER"
    assert "password_hash" not in str(reg_data)

    # Duplicate email rejected
    dup_resp = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Alex Driver",
            "email": "alex.driver@example.com",
            "password": "Strong1!Password",
        },
    )
    assert dup_resp.status_code == 409
    assert dup_resp.json()["code"] == "EMAIL_ALREADY_REGISTERED"

    # Valid login
    login_resp = client.post(
        "/api/v1/auth/login",
        json={
            "email": "alex.driver@example.com",
            "password": "Strong1!Password",
        },
    )
    assert login_resp.status_code == 200
    token = login_resp.json()["access_token"]

    # /me returns user profile without password_hash
    me_resp = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_resp.status_code == 200
    assert me_resp.json()["email"] == "alex.driver@example.com"
    assert "password_hash" not in me_resp.json()

    # Logout revokes token
    logout_resp = client.post(
        "/api/v1/auth/logout",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert logout_resp.status_code == 200

    me_after_logout = client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token}"},
    )
    assert me_after_logout.status_code == 401


def test_invalid_login_and_disabled_account_rejected(
    client: TestClient,
) -> None:
    client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Inactive User",
            "email": "inactive@example.com",
            "password": "Strong1!Password",
        },
    )

    wrong_pw = client.post(
        "/api/v1/auth/login",
        json={"email": "inactive@example.com", "password": "Wrong1!Password"},
    )
    assert wrong_pw.status_code == 401
    assert wrong_pw.json()["message"] == "Invalid email or password."

    wrong_email = client.post(
        "/api/v1/auth/login",
        json={"email": "nobody@example.com", "password": "Strong1!Password"},
    )
    assert wrong_email.status_code == 401
    assert wrong_email.json()["message"] == "Invalid email or password."

    # Disable account in DB
    factory = get_session_factory()
    with factory() as db:
        user = db.query(User).filter(User.email == "inactive@example.com").one()
        user.account_status = AccountStatus.DISABLED
        db.commit()

    disabled_login = client.post(
        "/api/v1/auth/login",
        json={"email": "inactive@example.com", "password": "Strong1!Password"},
    )
    assert disabled_login.status_code == 403
    assert disabled_login.json()["code"] == "ACCOUNT_INACTIVE"


def test_jwt_rejects_expired_malformed_and_unsigned_tokens(
    client: TestClient, test_settings: Settings
) -> None:
    reg = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "Token User",
            "email": "token@example.com",
            "password": "Strong1!Password",
        },
    )
    user_id = reg.json()["user"]["id"]

    expired_token, _, _ = create_access_token(
        user_id=user_id,
        role=UserRole.EV_OWNER.value,
        settings=test_settings,
        expires_delta=timedelta(minutes=-5),
    )
    assert (
        client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {expired_token}"},
        ).status_code
        == 401
    )

    unsigned_token = jwt.encode(
        {"sub": user_id, "role": "EV_OWNER", "jti": "x", "iss": "evsafeinfra"},
        key="",
        algorithm="none",
    )
    assert (
        client.get(
            "/api/v1/auth/me",
            headers={"Authorization": f"Bearer {unsigned_token}"},
        ).status_code
        == 401
    )

    assert (
        client.get(
            "/api/v1/auth/me",
            headers={"Authorization": "Bearer malformed.jwt.value"},
        ).status_code
        == 401
    )


def test_rbac_role_and_permission_enforcement(test_settings: Settings) -> None:
    assert role_has_permission(UserRole.EV_OWNER, Permission.VEHICLE_MANAGE_OWN)
    assert not role_has_permission(UserRole.EV_OWNER, Permission.ADMIN_ACCESS)
    assert role_has_permission(
        UserRole.STATION_OPERATOR, Permission.STATION_MANAGE_ASSIGNED
    )
    assert role_has_permission(UserRole.ADMIN, Permission.ADMIN_ACCESS)

    app = create_app(settings_override=test_settings)
    probe_router = APIRouter()

    @probe_router.get("/__rbac/owner")
    def owner_only(
        user: User = Depends(require_roles(UserRole.EV_OWNER)),
    ) -> dict[str, str]:
        return {"role": user.role.value}

    @probe_router.get("/__rbac/operator")
    def operator_only(
        user: User = Depends(require_permission(Permission.STATION_MANAGE_ASSIGNED)),
    ) -> dict[str, str]:
        return {"role": user.role.value}

    @probe_router.get("/__rbac/admin")
    def admin_only(
        user: User = Depends(require_roles(UserRole.ADMIN)),
    ) -> dict[str, str]:
        return {"role": user.role.value}

    app.include_router(probe_router)

    from app.database.models import Base
    from app.database.session import create_db_engine

    engine = create_db_engine(test_settings)
    Base.metadata.create_all(bind=engine)
    engine.dispose()

    with TestClient(app) as tc:
        factory = get_session_factory()
        with factory() as db:
            owner = User(
                full_name="Owner One",
                email="owner1@example.com",
                password_hash=hash_password("Strong1!Password"),
                role=UserRole.EV_OWNER,
            )
            operator = User(
                full_name="Operator One",
                email="operator1@example.com",
                password_hash=hash_password("Strong1!Password"),
                role=UserRole.STATION_OPERATOR,
            )
            admin = User(
                full_name="Admin One",
                email="admin1@example.com",
                password_hash=hash_password("Strong1!Password"),
                role=UserRole.ADMIN,
            )
            db.add_all([owner, operator, admin])
            db.commit()

        owner_token = tc.post(
            "/api/v1/auth/login",
            json={"email": "owner1@example.com", "password": "Strong1!Password"},
        ).json()["access_token"]
        op_token = tc.post(
            "/api/v1/auth/login",
            json={"email": "operator1@example.com", "password": "Strong1!Password"},
        ).json()["access_token"]
        admin_token = tc.post(
            "/api/v1/auth/login",
            json={"email": "admin1@example.com", "password": "Strong1!Password"},
        ).json()["access_token"]

        assert (
            tc.get(
                "/__rbac/owner",
                headers={"Authorization": f"Bearer {owner_token}"},
            ).status_code
            == 200
        )
        assert (
            tc.get(
                "/__rbac/operator",
                headers={"Authorization": f"Bearer {owner_token}"},
            ).status_code
            == 403
        )
        assert (
            tc.get(
                "/__rbac/operator",
                headers={"Authorization": f"Bearer {op_token}"},
            ).status_code
            == 200
        )
        assert (
            tc.get(
                "/__rbac/admin",
                headers={"Authorization": f"Bearer {op_token}"},
            ).status_code
            == 403
        )
        assert (
            tc.get(
                "/__rbac/admin",
                headers={"Authorization": f"Bearer {admin_token}"},
            ).status_code
            == 200
        )

