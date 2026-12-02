from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.rbac import Permission
from app.database.models.session import SessionStatus
from app.database.models.station import ChargerStatus
from app.database.models.user import User, UserRole
from app.database.session import get_db
from app.modules.audit.schemas import AuditLogResponse
from app.modules.auth.dependencies import require_permission, require_roles
from app.modules.operator.schemas import (
    OperatorChargerItem,
    OperatorMaintenanceResponse,
    OperatorOverviewResponse,
    OperatorStationDetailResponse,
)
from app.modules.operator.service import (
    advance_operator_station_queue,
    get_operator_activity,
    get_operator_maintenance,
    get_operator_overview,
    get_operator_session_detail,
    get_operator_station_detail,
    list_operator_chargers,
    list_operator_queue,
    list_operator_sessions,
    list_operator_stations,
    update_operator_charger_status,
)
from app.modules.queue.schemas import QueueEntryResponse
from app.modules.sessions.schemas import SessionResponse
from app.modules.stations.schemas import (
    ChargerResponse,
    ChargerStatusUpdateRequest,
    StationResponse,
)

operator_router = APIRouter(prefix="/operator", tags=["Station Operator"])

_operator_auth = [
    Depends(require_roles(UserRole.STATION_OPERATOR, UserRole.ADMIN)),
    Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
]


@operator_router.get(
    "/overview",
    response_model=OperatorOverviewResponse,
    dependencies=_operator_auth,
    summary="Get Station Operator operational overview for assigned stations",
)
def read_operator_overview(
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> OperatorOverviewResponse:
    return get_operator_overview(db=db, user=current_user)


@operator_router.get(
    "/stations",
    response_model=list[StationResponse],
    dependencies=_operator_auth,
    summary="List stations assigned to the authenticated Station Operator",
)
def read_operator_stations(
    search: str | None = Query(default=None),
    status: ChargerStatus | None = Query(default=None),
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> list[StationResponse]:
    return list_operator_stations(
        db=db, user=current_user, search=search, status_filter=status
    )


@operator_router.get(
    "/stations/{station_id}",
    response_model=OperatorStationDetailResponse,
    dependencies=_operator_auth,
    summary="Get operational station detail for an assigned station",
)
def read_operator_station_detail(
    station_id: str,
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> OperatorStationDetailResponse:
    return get_operator_station_detail(db=db, user=current_user, station_id=station_id)


@operator_router.get(
    "/chargers",
    response_model=list[OperatorChargerItem],
    dependencies=_operator_auth,
    summary="List chargers across assigned stations",
)
def read_operator_chargers(
    station_id: str | None = Query(default=None),
    status: ChargerStatus | None = Query(default=None),
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> list[OperatorChargerItem]:
    return list_operator_chargers(
        db=db, user=current_user, station_id=station_id, status_filter=status
    )


@operator_router.patch(
    "/chargers/{charger_id}/status",
    response_model=ChargerResponse,
    dependencies=_operator_auth,
    summary="Update charger availability/maintenance status on an assigned station",
)
def patch_operator_charger_status(
    charger_id: str,
    payload: ChargerStatusUpdateRequest,
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> ChargerResponse:
    return update_operator_charger_status(
        db=db, user=current_user, charger_id=charger_id, new_status=payload.status
    )


@operator_router.get(
    "/sessions",
    response_model=list[SessionResponse],
    dependencies=_operator_auth,
    summary="List charging sessions across assigned stations",
)
def read_operator_sessions(
    station_id: str | None = Query(default=None),
    status: SessionStatus | None = Query(default=None),
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> list[SessionResponse]:
    return list_operator_sessions(
        db=db, user=current_user, station_id=station_id, status_filter=status
    )


@operator_router.get(
    "/sessions/{session_id}",
    response_model=SessionResponse,
    dependencies=_operator_auth,
    summary="Inspect a charging session at an assigned station",
)
def read_operator_session_detail(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> SessionResponse:
    return get_operator_session_detail(db=db, user=current_user, session_id=session_id)


@operator_router.get(
    "/queue",
    response_model=list[QueueEntryResponse],
    dependencies=_operator_auth,
    summary="List active queue entries across assigned stations",
)
def read_operator_queue(
    station_id: str | None = Query(default=None),
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> list[QueueEntryResponse]:
    return list_operator_queue(db=db, user=current_user, station_id=station_id)


@operator_router.post(
    "/queue/stations/{station_id}/advance",
    response_model=QueueEntryResponse | None,
    dependencies=_operator_auth,
    summary="Advance queue to next matching entry at an assigned station",
)
def post_operator_advance_queue(
    station_id: str,
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> QueueEntryResponse | None:
    return advance_operator_station_queue(
        db=db, user=current_user, station_id=station_id
    )


@operator_router.get(
    "/maintenance",
    response_model=OperatorMaintenanceResponse,
    dependencies=_operator_auth,
    summary="Get maintenance & offline chargers plus audit history for assigned stations",
)
def read_operator_maintenance(
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> OperatorMaintenanceResponse:
    return get_operator_maintenance(db=db, user=current_user)


@operator_router.get(
    "/activity",
    response_model=list[AuditLogResponse],
    dependencies=_operator_auth,
    summary="List real operational audit activity for assigned stations",
)
def read_operator_activity(
    station_id: str | None = Query(default=None),
    current_user: User = Depends(require_permission(Permission.OPERATOR_PORTAL_ACCESS)),
    db: Session = Depends(get_db),
) -> list[AuditLogResponse]:
    return get_operator_activity(db=db, user=current_user, station_id=station_id)

