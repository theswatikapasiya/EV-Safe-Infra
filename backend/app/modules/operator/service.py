from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.exceptions import ForbiddenException, NotFoundException
from app.database.models.audit import AuditCategory, AuditLog, AuditResult
from app.database.models.queue import ChargingQueueEntry, QueueStatus
from app.database.models.session import ChargingSession, SessionStatus
from app.database.models.station import (
    Charger,
    ChargerStatus,
    ChargingStation,
    OperatorStationAssignment,
)
from app.database.models.user import User, UserRole
from app.modules.audit.schemas import AuditLogResponse
from app.modules.audit.service import record_audit_log
from app.modules.auth.dependencies import ensure_station_access
from app.modules.operator.schemas import (
    OperatorAlertItem,
    OperatorChargerItem,
    OperatorMaintenanceResponse,
    OperatorOperationsSummary,
    OperatorOverviewResponse,
    OperatorStationDetailResponse,
    OperatorStationSummary,
)
from app.modules.queue.schemas import QueueEntryResponse
from app.modules.queue.service import operator_advance_queue, to_queue_response
from app.modules.sessions.schemas import SessionResponse
from app.modules.sessions.service import to_session_response
from app.modules.stations.schemas import ChargerResponse, StationResponse
from app.modules.stations.service import serialize_station, update_charger_status


def _get_authorized_station_ids(db: Session, user: User) -> list[str]:
    if user.role == UserRole.ADMIN:
        return list(db.scalars(select(ChargingStation.id).order_by(ChargingStation.id)).all())

    return list(
        db.scalars(
            select(OperatorStationAssignment.station_id)
            .where(OperatorStationAssignment.operator_user_id == user.id)
            .order_by(OperatorStationAssignment.station_id)
        ).all()
    )


def _load_authorized_stations(db: Session, user: User) -> list[ChargingStation]:
    station_ids = _get_authorized_station_ids(db, user)
    if not station_ids:
        return []
    return list(
        db.scalars(
            select(ChargingStation)
            .options(selectinload(ChargingStation.chargers))
            .where(ChargingStation.id.in_(station_ids))
            .order_by(ChargingStation.name.asc())
        ).all()
    )


def _open_sessions_by_charger(
    db: Session, station_ids: list[str]
) -> dict[str, ChargingSession]:
    if not station_ids:
        return {}
    rows = db.scalars(
        select(ChargingSession).where(
            ChargingSession.station_id.in_(station_ids),
            ChargingSession.status.in_(
                [SessionStatus.AUTHORIZED, SessionStatus.ACTIVE, SessionStatus.PAUSED]
            ),
        )
    ).all()
    return {row.charger_id: row for row in rows}


def _to_operator_charger(
    charger: Charger,
    station_name: str,
    active_session: ChargingSession | None,
) -> OperatorChargerItem:
    maintenance_status = (
        "MAINTENANCE"
        if charger.status == ChargerStatus.MAINTENANCE
        else "OFFLINE"
        if charger.status == ChargerStatus.OFFLINE
        else "NORMAL"
    )
    return OperatorChargerItem(
        id=charger.id,
        station_id=charger.station_id,
        station_name=station_name,
        charger_name=charger.charger_name,
        charger_type=charger.charger_type,
        connector_type=charger.connector_type,
        power_kw=charger.power_kw,
        status=charger.status,
        current_session_id=active_session.id if active_session else None,
        current_session_status=active_session.status if active_session else None,
        maintenance_status=maintenance_status,
        updated_at=charger.updated_at,
    )


def _list_scoped_audit_logs(
    db: Session,
    user: User,
    station_ids: list[str],
    limit: int = 50,
    action_filter: str | None = None,
) -> list[AuditLogResponse]:
    if not station_ids and user.role != UserRole.ADMIN:
        return []

    stmt = select(AuditLog)
    if user.role != UserRole.ADMIN:
        stmt = stmt.where(AuditLog.station_id.in_(station_ids))
    else:
        stmt = stmt.where(AuditLog.station_id.is_not(None))

    if action_filter:
        stmt = stmt.where(AuditLog.action == action_filter)

    rows = db.scalars(
        stmt.order_by(AuditLog.created_at.desc()).limit(limit)
    ).all()
    return [AuditLogResponse.model_validate(row) for row in rows]


def get_operator_overview(db: Session, user: User) -> OperatorOverviewResponse:
    stations = _load_authorized_stations(db, user)
    station_ids = [s.id for s in stations]
    station_names = {s.id: s.name for s in stations}

    all_chargers = [c for s in stations for c in s.chargers]
    operational_stations = sum(
        1
        for s in stations
        if s.operational_status in {ChargerStatus.AVAILABLE, ChargerStatus.OCCUPIED}
    )
    stations_with_issues = sum(
        1
        for s in stations
        if s.operational_status in {ChargerStatus.OFFLINE, ChargerStatus.MAINTENANCE}
        or any(
            c.status in {ChargerStatus.OFFLINE, ChargerStatus.MAINTENANCE}
            for c in s.chargers
        )
    )

    station_summary = OperatorStationSummary(
        assigned_stations=len(stations),
        operational_stations=operational_stations,
        stations_with_issues=stations_with_issues,
        total_chargers=len(all_chargers),
        chargers_operational=sum(
            1 for c in all_chargers if c.status == ChargerStatus.AVAILABLE
        ),
        chargers_occupied=sum(
            1 for c in all_chargers if c.status == ChargerStatus.OCCUPIED
        ),
        chargers_unavailable=sum(
            1 for c in all_chargers if c.status == ChargerStatus.OFFLINE
        ),
        chargers_maintenance=sum(
            1 for c in all_chargers if c.status == ChargerStatus.MAINTENANCE
        ),
    )

    sessions: list[ChargingSession] = []
    queued_count = 0
    if station_ids:
        sessions = list(
            db.scalars(
                select(ChargingSession)
                .options(
                    selectinload(ChargingSession.vehicle),
                    selectinload(ChargingSession.station),
                    selectinload(ChargingSession.charger),
                )
                .where(ChargingSession.station_id.in_(station_ids))
                .order_by(ChargingSession.created_at.desc())
            ).all()
        )
        queued_count = len(
            db.scalars(
                select(ChargingQueueEntry.id).where(
                    ChargingQueueEntry.station_id.in_(station_ids),
                    ChargingQueueEntry.status.in_(
                        [QueueStatus.WAITING, QueueStatus.CALLED]
                    ),
                )
            ).all()
        )

    charging_operations = OperatorOperationsSummary(
        active_sessions=sum(
            1
            for sess in sessions
            if sess.status
            in {SessionStatus.AUTHORIZED, SessionStatus.ACTIVE, SessionStatus.PAUSED}
        ),
        queued_entries=queued_count,
        completed_sessions=sum(
            1 for sess in sessions if sess.status == SessionStatus.COMPLETED
        ),
        failed_sessions=sum(
            1 for sess in sessions if sess.status == SessionStatus.FAILED
        ),
    )

    alerts: list[OperatorAlertItem] = []
    for charger in all_chargers:
        if charger.status == ChargerStatus.OFFLINE:
            alerts.append(
                OperatorAlertItem(
                    id=f"alert-ch-{charger.id}",
                    severity="critical",
                    station_id=charger.station_id,
                    station_name=station_names.get(charger.station_id, charger.station_id),
                    source_type="charger",
                    source_id=charger.id,
                    title=f"Charger {charger.charger_name} offline",
                    detail=f"Unit {charger.id} ({charger.connector_type} {charger.power_kw} kW) is marked OFFLINE.",
                    observed_at=charger.updated_at,
                )
            )
        elif charger.status == ChargerStatus.MAINTENANCE:
            alerts.append(
                OperatorAlertItem(
                    id=f"alert-ch-{charger.id}",
                    severity="warning",
                    station_id=charger.station_id,
                    station_name=station_names.get(charger.station_id, charger.station_id),
                    source_type="charger",
                    source_id=charger.id,
                    title=f"Charger {charger.charger_name} in maintenance",
                    detail=f"Unit {charger.id} is undergoing maintenance and unavailable for charging.",
                    observed_at=charger.updated_at,
                )
            )

    for sess in sessions[:25]:
        if sess.status == SessionStatus.FAILED:
            alerts.append(
                OperatorAlertItem(
                    id=f"alert-sess-{sess.id}",
                    severity="warning",
                    station_id=sess.station_id,
                    station_name=station_names.get(sess.station_id, sess.station_id),
                    source_type="session",
                    source_id=sess.id,
                    title="Failed charging session recorded",
                    detail=f"Session {sess.id} on charger {sess.charger_id} ended with FAILED status.",
                    observed_at=sess.updated_at,
                )
            )

    alerts.sort(key=lambda item: item.observed_at, reverse=True)

    recent_activity = _list_scoped_audit_logs(
        db=db, user=user, station_ids=station_ids, limit=10
    )

    return OperatorOverviewResponse(
        station_summary=station_summary,
        charging_operations=charging_operations,
        alerts=alerts[:12],
        recent_activity=recent_activity,
        assigned_stations=[serialize_station(s) for s in stations],
    )


def list_operator_stations(
    db: Session,
    user: User,
    search: str | None = None,
    status_filter: ChargerStatus | None = None,
) -> list[StationResponse]:
    stations = _load_authorized_stations(db, user)
    results: list[StationResponse] = []
    q = search.strip().lower() if search else None

    for station in stations:
        if q and q not in station.name.lower() and q not in station.id.lower() and q not in station.city.lower() and q not in station.address.lower():
            continue
        if status_filter is not None and station.operational_status != status_filter:
            continue
        results.append(serialize_station(station))

    return results


def get_operator_station_detail(
    db: Session,
    user: User,
    station_id: str,
) -> OperatorStationDetailResponse:
    ensure_station_access(db=db, current_user=user, station_id=station_id)
    station = db.scalar(
        select(ChargingStation)
        .options(selectinload(ChargingStation.chargers))
        .where(ChargingStation.id == station_id)
    )
    if station is None:
        raise NotFoundException("Charging station was not found.")

    open_sessions = _open_sessions_by_charger(db, [station_id])
    chargers = [
        _to_operator_charger(c, station.name, open_sessions.get(c.id))
        for c in sorted(station.chargers, key=lambda item: item.id)
    ]

    active_session_rows = db.scalars(
        select(ChargingSession)
        .options(
            selectinload(ChargingSession.vehicle),
            selectinload(ChargingSession.station),
            selectinload(ChargingSession.charger),
        )
        .where(
            ChargingSession.station_id == station_id,
            ChargingSession.status.in_(
                [
                    SessionStatus.REQUESTED,
                    SessionStatus.QUEUED,
                    SessionStatus.AUTHORIZED,
                    SessionStatus.ACTIVE,
                    SessionStatus.PAUSED,
                ]
            ),
        )
        .order_by(ChargingSession.created_at.desc())
    ).all()

    queue_rows = db.scalars(
        select(ChargingQueueEntry)
        .options(
            selectinload(ChargingQueueEntry.vehicle),
            selectinload(ChargingQueueEntry.station),
        )
        .where(
            ChargingQueueEntry.station_id == station_id,
            ChargingQueueEntry.status.in_([QueueStatus.WAITING, QueueStatus.CALLED]),
        )
        .order_by(ChargingQueueEntry.position.asc(), ChargingQueueEntry.joined_at.asc())
    ).all()

    maintenance_items = [
        item for item in chargers if item.status in {ChargerStatus.MAINTENANCE, ChargerStatus.OFFLINE}
    ]
    recent_activity = _list_scoped_audit_logs(
        db=db, user=user, station_ids=[station_id], limit=15
    )

    return OperatorStationDetailResponse(
        station=serialize_station(station),
        chargers=chargers,
        active_sessions=[to_session_response(s) for s in active_session_rows],
        queue_entries=[to_queue_response(q) for q in queue_rows],
        maintenance_items=maintenance_items,
        recent_activity=recent_activity,
    )


def list_operator_chargers(
    db: Session,
    user: User,
    station_id: str | None = None,
    status_filter: ChargerStatus | None = None,
) -> list[OperatorChargerItem]:
    stations = _load_authorized_stations(db, user)
    if station_id:
        ensure_station_access(db=db, current_user=user, station_id=station_id)
        stations = [s for s in stations if s.id == station_id]

    station_ids = [s.id for s in stations]
    open_sessions = _open_sessions_by_charger(db, station_ids)
    items: list[OperatorChargerItem] = []

    for station in stations:
        for charger in sorted(station.chargers, key=lambda c: c.id):
            if status_filter is not None and charger.status != status_filter:
                continue
            items.append(
                _to_operator_charger(charger, station.name, open_sessions.get(charger.id))
            )

    return items


def update_operator_charger_status(
    db: Session,
    user: User,
    charger_id: str,
    new_status: ChargerStatus,
) -> ChargerResponse:
    charger = db.get(Charger, charger_id)
    if charger is None:
        raise NotFoundException("Charger was not found.")
    return update_charger_status(
        db=db,
        station_id=charger.station_id,
        charger_id=charger.id,
        new_status=new_status,
        current_user=user,
    )


def list_operator_sessions(
    db: Session,
    user: User,
    station_id: str | None = None,
    status_filter: SessionStatus | None = None,
) -> list[SessionResponse]:
    station_ids = _get_authorized_station_ids(db, user)
    if station_id:
        ensure_station_access(db=db, current_user=user, station_id=station_id)
        station_ids = [station_id]

    if not station_ids:
        return []

    stmt = (
        select(ChargingSession)
        .options(
            selectinload(ChargingSession.vehicle),
            selectinload(ChargingSession.station),
            selectinload(ChargingSession.charger),
        )
        .where(ChargingSession.station_id.in_(station_ids))
    )
    if status_filter is not None:
        stmt = stmt.where(ChargingSession.status == status_filter)

    rows = db.scalars(stmt.order_by(ChargingSession.created_at.desc())).all()
    return [to_session_response(s) for s in rows]


def get_operator_session_detail(
    db: Session,
    user: User,
    session_id: str,
) -> SessionResponse:
    sess = db.scalar(
        select(ChargingSession)
        .options(
            selectinload(ChargingSession.vehicle),
            selectinload(ChargingSession.station),
            selectinload(ChargingSession.charger),
        )
        .where(ChargingSession.id == session_id)
    )
    if sess is None:
        raise NotFoundException("Charging session was not found.")

    station_ids = _get_authorized_station_ids(db, user)
    if user.role != UserRole.ADMIN and sess.station_id not in station_ids:
        record_audit_log(
            db,
            actor=user,
            action="AUTHZ_SESSION_ACCESS_DENIED",
            category=AuditCategory.SECURITY,
            resource_type="charging_session",
            resource_id=session_id,
            station_id=sess.station_id,
            result=AuditResult.DENIED,
            detail="Station operator attempted access to unassigned station session.",
        )
        db.commit()
        raise ForbiddenException("You are not authorized to inspect this station session.")

    return to_session_response(sess)


def list_operator_queue(
    db: Session,
    user: User,
    station_id: str | None = None,
) -> list[QueueEntryResponse]:
    station_ids = _get_authorized_station_ids(db, user)
    if station_id:
        ensure_station_access(db=db, current_user=user, station_id=station_id)
        station_ids = [station_id]

    if not station_ids:
        return []

    rows = db.scalars(
        select(ChargingQueueEntry)
        .options(
            selectinload(ChargingQueueEntry.vehicle),
            selectinload(ChargingQueueEntry.station),
        )
        .where(
            ChargingQueueEntry.station_id.in_(station_ids),
            ChargingQueueEntry.status.in_([QueueStatus.WAITING, QueueStatus.CALLED]),
        )
        .order_by(
            ChargingQueueEntry.station_id.asc(),
            ChargingQueueEntry.position.asc(),
            ChargingQueueEntry.joined_at.asc(),
        )
    ).all()
    return [to_queue_response(r) for r in rows]


def advance_operator_station_queue(
    db: Session,
    user: User,
    station_id: str,
) -> QueueEntryResponse | None:
    return operator_advance_queue(db=db, station_id=station_id, user=user)


def get_operator_maintenance(db: Session, user: User) -> OperatorMaintenanceResponse:
    stations = _load_authorized_stations(db, user)
    station_ids = [s.id for s in stations]
    open_sessions = _open_sessions_by_charger(db, station_ids)

    maintenance_chargers: list[OperatorChargerItem] = []
    unavailable_chargers: list[OperatorChargerItem] = []

    for station in stations:
        for charger in sorted(station.chargers, key=lambda c: c.id):
            item = _to_operator_charger(charger, station.name, open_sessions.get(charger.id))
            if charger.status == ChargerStatus.MAINTENANCE:
                maintenance_chargers.append(item)
            elif charger.status == ChargerStatus.OFFLINE:
                unavailable_chargers.append(item)

    history = _list_scoped_audit_logs(
        db=db,
        user=user,
        station_ids=station_ids,
        limit=30,
        action_filter="CHARGER_STATUS_UPDATED",
    )

    return OperatorMaintenanceResponse(
        chargers_under_maintenance=maintenance_chargers,
        unavailable_chargers=unavailable_chargers,
        maintenance_history=history,
        work_order_workflow_implemented=False,
        api_requirements_note=(
            "Live charger MAINTENANCE/OFFLINE statuses and status-change audit logs come from PostgreSQL/SQLite. "
            "Dedicated maintenance tickets, technician scheduling, and root-cause work-order APIs (/api/v1/operator/maintenance/tickets) "
            "are not yet implemented in the backend."
        ),
    )


def get_operator_activity(
    db: Session,
    user: User,
    station_id: str | None = None,
) -> list[AuditLogResponse]:
    station_ids = _get_authorized_station_ids(db, user)
    if station_id:
        ensure_station_access(db=db, current_user=user, station_id=station_id)
        station_ids = [station_id]

    return _list_scoped_audit_logs(
        db=db,
        user=user,
        station_ids=station_ids,
        limit=100,
    )

