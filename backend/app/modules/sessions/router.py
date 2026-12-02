from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.rbac import Permission
from app.database.models.user import User
from app.database.session import get_db
from app.modules.auth.dependencies import require_permission
from app.modules.sessions.schemas import SessionCreateRequest, SessionResponse
from app.modules.sessions.service import (
    cancel_session,
    complete_session,
    create_charging_session,
    get_active_session,
    get_session_detail,
    list_user_sessions,
    pause_session,
    resume_session,
    start_session,
    tick_session_simulation,
)

sessions_router = APIRouter(prefix="/sessions", tags=["Charging Sessions"])


@sessions_router.get(
    "",
    response_model=list[SessionResponse],
    summary="List authenticated user's charging sessions",
)
def read_sessions(
    current_user: User = Depends(require_permission(Permission.SESSION_READ_OWN)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> list[SessionResponse]:
    return list_user_sessions(db=db, user=current_user, settings=settings)


@sessions_router.get(
    "/active",
    response_model=SessionResponse | None,
    summary="Get current active/paused/authorized charging session",
)
def read_active_session(
    current_user: User = Depends(require_permission(Permission.SESSION_READ_OWN)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionResponse | None:
    return get_active_session(db=db, user=current_user, settings=settings)


@sessions_router.post(
    "",
    response_model=SessionResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Authorize and create a new simulated charging session",
)
def create_session(
    payload: SessionCreateRequest,
    current_user: User = Depends(require_permission(Permission.SESSION_INITIATE)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionResponse:
    return create_charging_session(
        db=db, user=current_user, payload=payload, settings=settings
    )


@sessions_router.get(
    "/{session_id}",
    response_model=SessionResponse,
    summary="Retrieve charging session details",
)
def read_session(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.SESSION_READ_OWN)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionResponse:
    return get_session_detail(
        db=db, session_id=session_id, user=current_user, settings=settings
    )


@sessions_router.post(
    "/{session_id}/start",
    response_model=SessionResponse,
    summary="Start an authorized charging session",
)
def start_charging_session(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.SESSION_INITIATE)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionResponse:
    return start_session(
        db=db, session_id=session_id, user=current_user, settings=settings
    )


@sessions_router.post(
    "/{session_id}/pause",
    response_model=SessionResponse,
    summary="Pause an active charging session",
)
def pause_charging_session(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.SESSION_INITIATE)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionResponse:
    return pause_session(
        db=db, session_id=session_id, user=current_user, settings=settings
    )


@sessions_router.post(
    "/{session_id}/resume",
    response_model=SessionResponse,
    summary="Resume a paused charging session",
)
def resume_charging_session(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.SESSION_INITIATE)),
    db: Session = Depends(get_db),
) -> SessionResponse:
    return resume_session(db=db, session_id=session_id, user=current_user)


@sessions_router.post(
    "/{session_id}/tick",
    response_model=SessionResponse,
    summary="Advance server-controlled simulation by one configured interval",
)
def simulate_tick(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.SESSION_INITIATE)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionResponse:
    return tick_session_simulation(
        db=db, session_id=session_id, user=current_user, settings=settings
    )


@sessions_router.post(
    "/{session_id}/complete",
    response_model=SessionResponse,
    summary="Complete charging session and generate simulated billing transaction",
)
def complete_charging_session(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.SESSION_INITIATE)),
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
) -> SessionResponse:
    return complete_session(
        db=db, session_id=session_id, user=current_user, settings=settings
    )


@sessions_router.post(
    "/{session_id}/cancel",
    response_model=SessionResponse,
    summary="Cancel an authorized or paused charging session",
)
def cancel_charging_session(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.SESSION_INITIATE)),
    db: Session = Depends(get_db),
) -> SessionResponse:
    return cancel_session(db=db, session_id=session_id, user=current_user)

