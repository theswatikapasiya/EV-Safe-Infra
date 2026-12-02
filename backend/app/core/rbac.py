from enum import StrEnum

from app.database.models.user import UserRole


class Permission(StrEnum):
    VEHICLE_MANAGE_OWN = "vehicle:manage_own"
    STATION_READ = "station:read"
    STATION_MANAGE_ASSIGNED = "station:manage_assigned"
    OPERATOR_PORTAL_ACCESS = "operator:portal_access"
    SESSION_INITIATE = "session:initiate"
    SESSION_READ_OWN = "session:read_own"
    QUEUE_MANAGE_OWN = "queue:manage_own"
    BILLING_READ_OWN = "billing:read_own"
    ADMIN_ACCESS = "admin:access"
    ADMIN_USER_MANAGE = "admin:user_manage"
    ADMIN_INFRA_MANAGE = "admin:infra_manage"
    ADMIN_SECURITY_READ = "admin:security_read"
    ADMIN_ATTACK_LAB = "admin:attack_lab"
    AUDIT_READ = "audit:read"


ROLE_PERMISSIONS: dict[UserRole, frozenset[Permission]] = {
    UserRole.EV_OWNER: frozenset(
        {
            Permission.VEHICLE_MANAGE_OWN,
            Permission.STATION_READ,
            Permission.SESSION_INITIATE,
            Permission.SESSION_READ_OWN,
            Permission.QUEUE_MANAGE_OWN,
            Permission.BILLING_READ_OWN,
        }
    ),
    UserRole.STATION_OPERATOR: frozenset(
        {
            Permission.STATION_READ,
            Permission.STATION_MANAGE_ASSIGNED,
            Permission.OPERATOR_PORTAL_ACCESS,
        }
    ),
    UserRole.ADMIN: frozenset(Permission),
}


def role_has_permission(role: UserRole, permission: Permission) -> bool:
    """Return True if the specified role grants the requested permission."""
    return permission in ROLE_PERMISSIONS.get(role, frozenset())
