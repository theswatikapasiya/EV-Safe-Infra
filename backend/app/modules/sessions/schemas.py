from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field

from app.database.models.session import SessionStatus


class SessionCreateRequest(BaseModel):
    vehicle_id: str
    station_id: str
    charger_id: str
    start_immediately: bool = False
    idempotency_key: str | None = Field(default=None, min_length=4, max_length=64)


class SessionResponse(BaseModel):
    id: str
    user_id: str
    vehicle_id: str
    vehicle_label: str
    station_id: str
    station_name: str
    charger_id: str
    charger_name: str
    connector_type: str
    charger_power_kw: Decimal
    effective_power_kw: Decimal
    status: SessionStatus
    start_time: datetime | None
    end_time: datetime | None
    accumulated_active_seconds: int
    energy_consumed_kwh: Decimal
    rate_per_kwh: Decimal
    estimated_cost: Decimal
    final_cost: Decimal | None
    is_simulated: bool
    created_at: datetime
    updated_at: datetime

