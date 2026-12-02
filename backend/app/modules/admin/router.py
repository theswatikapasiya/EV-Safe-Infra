from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.rbac import Permission
from app.database.models.audit import AuditCategory, AuditResult
from app.database.models.session import SessionStatus
from app.database.models.station import ChargerStatus
from app.database.models.user import AccountStatus, User, UserRole
from app.database.session import get_db
from app.modules.admin.schemas import (
    AdminOperatorAssignmentRequest,
    AdminOverviewResponse,
    AdminSecurityOverviewResponse,
    AdminStationItem,
    AdminSystemHealthResponse,
    AdminUserItem,
    AdminUserRoleUpdateRequest,
    AdminUserStatusUpdateRequest,
    AttackLabCategoryItem,
    AttackLabStatusResponse,
)
from app.modules.admin.service import (
    assign_operator_to_station,
    get_admin_overview,
    get_admin_security_overview,
    get_attack_lab_status,
    get_system_health,
    list_admin_audit_logs,
    list_admin_chargers,
    list_admin_sessions,
    list_admin_stations,
    list_admin_users,
    remove_operator_from_station,
    update_admin_user_role,
    update_admin_user_status,
)
from app.modules.audit.schemas import AuditLogResponse
from app.modules.auth.dependencies import require_permission, require_roles
from app.modules.operator.schemas import OperatorChargerItem
from app.modules.sessions.schemas import SessionResponse

admin_router = APIRouter(prefix="/admin", tags=["Administration & Security"])

_admin_only = [
    Depends(require_roles(UserRole.ADMIN)),
    Depends(require_permission(Permission.ADMIN_ACCESS)),
]


@admin_router.get(
    "/overview",
    response_model=AdminOverviewResponse,
    dependencies=_admin_only,
    summary="Get platform-wide Admin & Security Command Centre overview",
)
def read_admin_overview(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AdminOverviewResponse:
    return get_admin_overview(db=db, settings=settings)


@admin_router.get(
    "/users",
    response_model=list[AdminUserItem],
    dependencies=_admin_only,
    summary="List registered users with role and status filters",
)
def read_admin_users(
    search: str | None = Query(default=None),
    role: UserRole | None = Query(default=None),
    account_status: AccountStatus | None = Query(default=None),
    _: User = Depends(require_permission(Permission.ADMIN_USER_MANAGE)),
    db: Session = Depends(get_db),
) -> list[AdminUserItem]:
    return list_admin_users(
        db=db, search=search, role=role, account_status=account_status
    )


@admin_router.patch(
    "/users/{user_id}/role",
    response_model=AdminUserItem,
    dependencies=_admin_only,
    summary="Update a user's RBAC role (self-demotion protected)",
)
def patch_admin_user_role(
    user_id: str,
    payload: AdminUserRoleUpdateRequest,
    current_user: User = Depends(require_permission(Permission.ADMIN_USER_MANAGE)),
    db: Session = Depends(get_db),
) -> AdminUserItem:
    return update_admin_user_role(
        db=db, actor=current_user, target_user_id=user_id, new_role=payload.role
    )


@admin_router.patch(
    "/users/{user_id}/status",
    response_model=AdminUserItem,
    dependencies=_admin_only,
    summary="Activate, suspend, or disable a user account",
)
def patch_admin_user_status(
    user_id: str,
    payload: AdminUserStatusUpdateRequest,
    current_user: User = Depends(require_permission(Permission.ADMIN_USER_MANAGE)),
    db: Session = Depends(get_db),
) -> AdminUserItem:
    return update_admin_user_status(
        db=db,
        actor=current_user,
        target_user_id=user_id,
        new_status=payload.account_status,
    )


@admin_router.get(
    "/stations",
    response_model=list[AdminStationItem],
    dependencies=_admin_only,
    summary="List all charging stations and operator assignments",
)
def read_admin_stations(
    _: User = Depends(require_permission(Permission.ADMIN_INFRA_MANAGE)),
    db: Session = Depends(get_db),
) -> list[AdminStationItem]:
    return list_admin_stations(db=db)


@admin_router.post(
    "/stations/{station_id}/assignments",
    response_model=AdminStationItem,
    status_code=status.HTTP_201_CREATED,
    dependencies=_admin_only,
    summary="Assign a STATION_OPERATOR to manage a charging station",
)
def post_station_assignment(
    station_id: str,
    payload: AdminOperatorAssignmentRequest,
    current_user: User = Depends(require_permission(Permission.ADMIN_INFRA_MANAGE)),
    db: Session = Depends(get_db),
) -> AdminStationItem:
    return assign_operator_to_station(
        db=db,
        actor=current_user,
        station_id=station_id,
        operator_user_id=payload.operator_user_id,
    )


@admin_router.delete(
    "/stations/{station_id}/assignments/{user_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=_admin_only,
    summary="Remove a STATION_OPERATOR assignment from a station",
)
def delete_station_assignment(
    station_id: str,
    user_id: str,
    current_user: User = Depends(require_permission(Permission.ADMIN_INFRA_MANAGE)),
    db: Session = Depends(get_db),
) -> None:
    remove_operator_from_station(
        db=db, actor=current_user, station_id=station_id, operator_user_id=user_id
    )


@admin_router.get(
    "/chargers",
    response_model=list[OperatorChargerItem],
    dependencies=_admin_only,
    summary="List platform-wide chargers across all stations",
)
def read_admin_chargers(
    station_id: str | None = Query(default=None),
    status: ChargerStatus | None = Query(default=None),
    _: User = Depends(require_permission(Permission.ADMIN_INFRA_MANAGE)),
    db: Session = Depends(get_db),
) -> list[OperatorChargerItem]:
    return list_admin_chargers(db=db, station_id=station_id, status_filter=status)


@admin_router.get(
    "/sessions",
    response_model=list[SessionResponse],
    dependencies=_admin_only,
    summary="List platform-wide charging sessions",
)
def read_admin_sessions(
    station_id: str | None = Query(default=None),
    status: SessionStatus | None = Query(default=None),
    _: User = Depends(require_permission(Permission.ADMIN_INFRA_MANAGE)),
    db: Session = Depends(get_db),
) -> list[SessionResponse]:
    return list_admin_sessions(db=db, station_id=station_id, status_filter=status)


@admin_router.get(
    "/audit-logs",
    response_model=list[AuditLogResponse],
    dependencies=_admin_only,
    summary="Query persistent system and security audit logs",
)
def read_admin_audit_logs(
    category: AuditCategory | None = Query(default=None),
    result: AuditResult | None = Query(default=None),
    search: str | None = Query(default=None),
    limit: int = Query(default=100, ge=1, le=500),
    _: User = Depends(require_permission(Permission.AUDIT_READ)),
    db: Session = Depends(get_db),
) -> list[AuditLogResponse]:
    return list_admin_audit_logs(
        db=db, category=category, result=result, search=search, limit=limit
    )


@admin_router.get(
    "/system-health",
    response_model=AdminSystemHealthResponse,
    dependencies=_admin_only,
    summary="Get safe backend, database, Redis, and migration status",
)
def read_admin_system_health(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> AdminSystemHealthResponse:
    return get_system_health(db=db, settings=settings)


@admin_router.get(
    "/security/overview",
    response_model=AdminSecurityOverviewResponse,
    dependencies=_admin_only,
    summary="Get Security Operations summary from persisted audit logs",
)
def read_admin_security_overview(
    _: User = Depends(require_permission(Permission.ADMIN_SECURITY_READ)),
    db: Session = Depends(get_db),
) -> AdminSecurityOverviewResponse:
    return get_admin_security_overview(db=db)


@admin_router.get(
    "/security/attack-lab/status",
    response_model=AttackLabStatusResponse,
    dependencies=_admin_only,
    summary="Get Attack Lab status and authorized environment declaration (Admin only)",
)
def read_attack_lab_status(
    _: User = Depends(require_permission(Permission.ADMIN_ATTACK_LAB)),
) -> AttackLabStatusResponse:
    return get_attack_lab_status()


@admin_router.get(
    "/security/attack-lab/categories",
    response_model=list[AttackLabCategoryItem],
    dependencies=_admin_only,
    summary="List Attack Lab assessment categories (Admin only)",
)
def read_attack_lab_categories(
    _: User = Depends(require_permission(Permission.ADMIN_ATTACK_LAB)),
) -> list[AttackLabCategoryItem]:
    return get_attack_lab_status().categories

