from collections.abc import Callable
from typing import Any

import redis
from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.exceptions import (
    ForbiddenException,
    NotFoundException,
    UnauthorizedException,
)
from app.core.rbac import Permission, role_has_permission
from app.core.security import decode_access_token, is_token_revoked
from app.database.models.audit import AuditCategory, AuditResult
from app.database.models.station import ChargingStation, OperatorStationAssignment
from app.database.models.user import AccountStatus, User, UserRole
from app.database.session import get_db
from app.modules.audit.service import record_audit_log
from app.services.redis_client import get_redis

_bearer_scheme = HTTPBearer(auto_error=False)


def get_client_ip(request: Request) -> str | None:
    """Safely extract direct client IP without trusting spoofable headers."""
    if request.client and request.client.host:
        return request.client.host
    return None


def get_token_payload(
    credentials: HTTPAuthorizationCredentials | None = Depends(_bearer_scheme),
    settings: Settings = Depends(get_settings),
    redis_client: redis.Redis | None = Depends(get_redis),
) -> dict[str, Any]:
    """Extract, validate, and verify non-revoked JWT payload from Bearer header."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise UnauthorizedException("Authentication credentials are missing.")

    payload = decode_access_token(credentials.credentials, settings)
    jti = str(payload.get("jti", ""))
    if is_token_revoked(jti, redis_client):
        raise UnauthorizedException("Authentication token has been revoked.")
    return payload


def get_current_user(
    payload: dict[str, Any] = Depends(get_token_payload),
    db: Session = Depends(get_db),
) -> User:
    """Resolve authenticated active User entity from validated JWT payload."""
    user_id = str(payload.get("sub", ""))
    user = db.get(User, user_id)
    if user is None:
        raise UnauthorizedException("Authentication credentials are invalid.")

    if user.account_status != AccountStatus.ACTIVE:
        raise ForbiddenException("This account is currently disabled or suspended.")

    return user


def require_roles(*allowed_roles: UserRole) -> Callable[[User], User]:
    """Enforce role-based access control at the backend dependency boundary."""

    def _dependency(current_user: User = Depends(get_current_user)) -> User:
        if current_user.role not in allowed_roles:
            raise ForbiddenException(
                "You do not have the required role to access this resource."
            )
        return current_user

    return _dependency


def require_permission(permission: Permission) -> Callable[[User], User]:
    """Enforce centralized permission-matrix checks at the backend boundary."""

    def _dependency(current_user: User = Depends(get_current_user)) -> User:
        if not role_has_permission(current_user.role, permission):
            raise ForbiddenException(
                f"Missing required permission: {permission.value}"
            )
        return current_user

    return _dependency


def ensure_station_access(
    db: Session,
    current_user: User,
    station_id: str,
) -> ChargingStation:
    """Verify station exists and STATION_OPERATOR is assigned to it (ADMIN has full access)."""
    station = db.get(ChargingStation, station_id)
    if station is None:
        raise NotFoundException("Charging station was not found.")

    if current_user.role == UserRole.ADMIN:
        return station

    if current_user.role == UserRole.STATION_OPERATOR:
        assigned = db.scalar(
            select(OperatorStationAssignment).where(
                OperatorStationAssignment.operator_user_id == current_user.id,
                OperatorStationAssignment.station_id == station_id,
            )
        )
        if assigned is not None:
            return station

        record_audit_log(
            db,
            actor=current_user,
            action="AUTHZ_STATION_ACCESS_DENIED",
            category=AuditCategory.SECURITY,
            resource_type="charging_station",
            resource_id=station_id,
            station_id=station_id,
            result=AuditResult.DENIED,
            detail="Station operator attempted access to unassigned station.",
        )
        db.commit()
        raise ForbiddenException(
            "You are not assigned to manage this charging station."
        )

    raise ForbiddenException("You do not have permission to manage charging stations.")
