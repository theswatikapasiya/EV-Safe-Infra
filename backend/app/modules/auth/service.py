import logging

import redis
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.exceptions import (
    ConflictException,
    ForbiddenException,
    UnauthorizedException,
)
from app.core.security import (
    create_access_token,
    hash_password,
    revoke_token,
    verify_password,
)
from app.database.models.audit import AuditCategory, AuditResult
from app.database.models.user import AccountStatus, User, UserRole
from app.modules.audit.service import record_audit_log
from app.modules.auth.schemas import (
    AuthTokenResponse,
    LoginRequest,
    RegisterRequest,
    UserResponse,
)

logger = logging.getLogger("evsafeinfra.auth")


def register_user(
    db: Session,
    payload: RegisterRequest,
    settings: Settings,
    ip_address: str | None = None,
) -> AuthTokenResponse:
    """Create a new EV_OWNER user account with Argon2id password hashing."""
    existing = db.scalar(select(User).where(User.email == payload.email))
    if existing is not None:
        raise ConflictException(
            message="An account with this email address already exists.",
            code="EMAIL_ALREADY_REGISTERED",
        )

    user = User(
        full_name=payload.full_name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=UserRole.EV_OWNER,
        account_status=AccountStatus.ACTIVE,
    )
    db.add(user)
    db.flush()

    record_audit_log(
        db,
        actor=user,
        action="AUTH_REGISTER",
        category=AuditCategory.AUTH,
        resource_type="user",
        resource_id=user.id,
        result=AuditResult.SUCCESS,
        detail="Registered EV_OWNER account.",
        ip_address=ip_address,
    )
    db.commit()
    db.refresh(user)

    token, _, expires_in = create_access_token(
        user_id=user.id,
        role=user.role.value,
        settings=settings,
    )
    logger.info("Registered new user id=%s role=%s", user.id, user.role.value)

    return AuthTokenResponse(
        access_token=token,
        expires_in=expires_in,
        user=UserResponse.model_validate(user),
    )


def authenticate_user(
    db: Session,
    payload: LoginRequest,
    settings: Settings,
    ip_address: str | None = None,
) -> AuthTokenResponse:
    """Authenticate an existing user and issue a JWT access token."""
    user = db.scalar(select(User).where(User.email == payload.email))
    if user is None or not verify_password(payload.password, user.password_hash):
        logger.warning("Failed login attempt.")
        record_audit_log(
            db,
            actor=user,
            actor_email=payload.email,
            actor_role=user.role.value if user is not None else "ANONYMOUS",
            action="AUTH_LOGIN_FAILED",
            category=AuditCategory.AUTH,
            resource_type="auth_session",
            resource_id=user.id if user is not None else "unknown",
            result=AuditResult.FAILURE,
            detail="Invalid email or password.",
            ip_address=ip_address,
        )
        db.commit()
        raise UnauthorizedException(
            message="Invalid email or password.",
            code="INVALID_CREDENTIALS",
        )

    if user.account_status != AccountStatus.ACTIVE:
        logger.warning(
            "Blocked login for inactive account id=%s status=%s",
            user.id,
            user.account_status.value,
        )
        record_audit_log(
            db,
            actor=user,
            action="AUTH_LOGIN_BLOCKED_INACTIVE",
            category=AuditCategory.AUTH,
            resource_type="user",
            resource_id=user.id,
            result=AuditResult.DENIED,
            detail=f"Blocked login for account status {user.account_status.value}.",
            ip_address=ip_address,
        )
        db.commit()
        raise ForbiddenException(
            message="This account is currently disabled or suspended.",
            code="ACCOUNT_INACTIVE",
        )

    record_audit_log(
        db,
        actor=user,
        action="AUTH_LOGIN_SUCCESS",
        category=AuditCategory.AUTH,
        resource_type="user",
        resource_id=user.id,
        result=AuditResult.SUCCESS,
        detail=f"Authenticated as {user.role.value}.",
        ip_address=ip_address,
    )
    db.commit()

    token, _, expires_in = create_access_token(
        user_id=user.id,
        role=user.role.value,
        settings=settings,
    )
    logger.info("Authenticated user id=%s role=%s", user.id, user.role.value)

    return AuthTokenResponse(
        access_token=token,
        expires_in=expires_in,
        user=UserResponse.model_validate(user),
    )


def logout_user(
    token_payload: dict[str, object],
    redis_client: redis.Redis | None,
    db: Session | None = None,
    ip_address: str | None = None,
) -> None:
    """Revoke current JWT access token until its expiration."""
    jti = str(token_payload.get("jti", ""))
    exp = int(token_payload.get("exp", 0))
    if jti and exp > 0:
        revoke_token(jti=jti, exp_timestamp=exp, redis_client=redis_client)

    if db is not None:
        sub = str(token_payload.get("sub", ""))
        user = db.get(User, sub) if sub else None
        if user is not None:
            record_audit_log(
                db,
                actor=user,
                action="AUTH_LOGOUT",
                category=AuditCategory.AUTH,
                resource_type="auth_session",
                resource_id=jti or user.id,
                result=AuditResult.SUCCESS,
                detail="Access token revoked on logout.",
                ip_address=ip_address,
            )
            db.commit()
