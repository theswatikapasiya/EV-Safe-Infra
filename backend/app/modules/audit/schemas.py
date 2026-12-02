from datetime import datetime

from pydantic import BaseModel, ConfigDict

from app.database.models.audit import AuditCategory, AuditResult


class AuditLogResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    actor_user_id: str | None
    actor_email: str
    actor_role: str
    action: str
    category: AuditCategory
    resource_type: str
    resource_id: str
    station_id: str | None
    result: AuditResult
    detail: str
    ip_address: str | None
    created_at: datetime

