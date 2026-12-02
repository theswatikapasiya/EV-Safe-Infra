from datetime import datetime

from pydantic import BaseModel

from app.database.models.queue import QueueStatus
from app.database.models.station import ChargerType


class QueueJoinRequest(BaseModel):
    station_id: str
    vehicle_id: str
    preferred_charger_type: ChargerType | None = None


class QueueEntryResponse(BaseModel):
    id: str
    user_id: str
    vehicle_id: str
    vehicle_label: str
    station_id: str
    station_name: str
    preferred_charger_type: ChargerType | None
    status: QueueStatus
    position: int
    joined_at: datetime
    called_at: datetime | None
    expires_at: datetime | None

