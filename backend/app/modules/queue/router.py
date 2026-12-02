from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.rbac import Permission
from app.database.models.user import User, UserRole
from app.database.session import get_db
from app.modules.auth.dependencies import require_permission, require_roles
from app.modules.queue.schemas import QueueEntryResponse, QueueJoinRequest
from app.modules.queue.service import (
    cancel_queue_entry,
    join_station_queue,
    list_station_queue_entries,
    list_user_queue_entries,
    operator_advance_queue,
)
from app.modules.sessions.schemas import SessionResponse
from app.modules.sessions.service import create_session_from_called_queue

queue_router = APIRouter(prefix="/queue", tags=["Queue Management"])


@queue_router.get(
    "",
    response_model=list[QueueEntryResponse],
    summary="List authenticated user's queue entries",
)
def read_user_queue(
    current_user: User = Depends(require_permission(Permission.QUEUE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> list[QueueEntryResponse]:
    return list_user_queue_entries(db=db, user=current_user)


@queue_router.post(
    "",
    response_model=QueueEntryResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Join station charging queue",
)
def join_queue(
    payload: QueueJoinRequest,
    current_user: User = Depends(require_permission(Permission.QUEUE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> QueueEntryResponse:
    return join_station_queue(db=db, user=current_user, payload=payload)


@queue_router.post(
    "/{queue_id}/cancel",
    response_model=QueueEntryResponse,
    summary="Cancel a waiting or called queue entry",
)
def cancel_queue(
    queue_id: str,
    current_user: User = Depends(require_permission(Permission.QUEUE_MANAGE_OWN)),
    db: Session = Depends(get_db),
) -> QueueEntryResponse:
    return cancel_queue_entry(db=db, queue_id=queue_id, user=current_user)


@queue_router.post(
    "/{queue_id}/start-session",
    response_model=SessionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Convert a CALLED queue entry into an active charging session",
)
def start_session_from_queue(
    queue_id: str,
    current_user: User = Depends(require_permission(Permission.SESSION_INITIATE)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionResponse:
    return create_session_from_called_queue(
        db=db, queue_id=queue_id, user=current_user, settings=settings
    )


@queue_router.get(
    "/stations/{station_id}",
    response_model=list[QueueEntryResponse],
    summary="View active queue entries at a station",
)
def read_station_queue(
    station_id: str,
    _: User = Depends(require_permission(Permission.STATION_READ)),
    db: Session = Depends(get_db),
) -> list[QueueEntryResponse]:
    return list_station_queue_entries(db=db, station_id=station_id)


@queue_router.post(
    "/stations/{station_id}/advance",
    response_model=QueueEntryResponse | None,
    summary="Advance station queue to next matching waiting entry (Operator / Admin)",
)
def advance_queue(
    station_id: str,
    current_user: User = Depends(
        require_roles(UserRole.STATION_OPERATOR, UserRole.ADMIN)
    ),
    db: Session = Depends(get_db),
) -> QueueEntryResponse | None:
    return operator_advance_queue(
        db=db, station_id=station_id, user=current_user
    )

