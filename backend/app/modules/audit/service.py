from sqlalchemy.orm import Session

from app.database.models.audit import AuditCategory, AuditLog, AuditResult
from app.database.models.user import User


def record_audit_log(
    db: Session,
    *,
    action: str,
    category: AuditCategory,
    resource_type: str,
    resource_id: str,
    result: AuditResult,
    detail: str = "",
    actor: User | None = None,
    actor_email: str | None = None,
    actor_role: str | None = None,
    station_id: str | None = None,
    ip_address: str | None = None,
) -> AuditLog:
    """Append an audit log record cleanly without committing caller transactions unless flushed."""
    entry = AuditLog(
        actor_user_id=actor.id if actor is not None else None,
        actor_email=(actor.email if actor is not None else (actor_email or "anonymous")),
        actor_role=(actor.role.value if actor is not None else (actor_role or "ANONYMOUS")),
        action=action,
        category=category,
        resource_type=resource_type,
        resource_id=resource_id,
        station_id=station_id,
        result=result,
        detail=detail[:500],
        ip_address=ip_address[:64] if ip_address else None,
    )
    db.add(entry)
    return entry

