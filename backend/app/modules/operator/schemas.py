from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel

from app.database.models.session import SessionStatus
from app.database.models.station import ChargerStatus, ChargerType
from app.modules.audit.schemas import AuditLogResponse
from app.modules.queue.schemas import QueueEntryResponse
from app.modules.sessions.schemas import SessionResponse
from app.modules.stations.schemas import StationResponse


class OperatorStationSummary(BaseModel):
    assigned_stations: int
    operational_stations: int
    stations_with_issues: int
    total_chargers: int
    chargers_operational: int
    chargers_occupied: int
    chargers_unavailable: int
    chargers_maintenance: int


class OperatorOperationsSummary(BaseModel):
    active_sessions: int
    queued_entries: int
    completed_sessions: int
    failed_sessions: int


class OperatorAlertItem(BaseModel):
    id: str
    severity: Literal["warning", "critical", "info"]
    station_id: str
    station_name: str
    source_type: Literal["charger", "session"]
    source_id: str
    title: str
    detail: str
    observed_at: datetime


class OperatorOverviewResponse(BaseModel):
    station_summary: OperatorStationSummary
    charging_operations: OperatorOperationsSummary
    alerts: list[OperatorAlertItem]
    recent_activity: list[AuditLogResponse]
    assigned_stations: list[StationResponse]


class OperatorChargerItem(BaseModel):
    id: str
    station_id: str
    station_name: str
    charger_name: str
    charger_type: ChargerType
    connector_type: str
    power_kw: Decimal
    status: ChargerStatus
    current_session_id: str | None
    current_session_status: SessionStatus | None
    maintenance_status: Literal["NORMAL", "MAINTENANCE", "OFFLINE"]
    updated_at: datetime


class OperatorStationDetailResponse(BaseModel):
    station: StationResponse
    chargers: list[OperatorChargerItem]
    active_sessions: list[SessionResponse]
    queue_entries: list[QueueEntryResponse]
    maintenance_items: list[OperatorChargerItem]
    recent_activity: list[AuditLogResponse]


class OperatorMaintenanceResponse(BaseModel):
    chargers_under_maintenance: list[OperatorChargerItem]
    unavailable_chargers: list[OperatorChargerItem]
    maintenance_history: list[AuditLogResponse]
    work_order_workflow_implemented: bool = False
    api_requirements_note: str

