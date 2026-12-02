from datetime import UTC, datetime, timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app.core.exceptions import (
    AppException,
    ConflictException,
    ForbiddenException,
    NotFoundException,
)
from app.database.models.audit import AuditCategory, AuditResult
from app.database.models.queue import ChargingQueueEntry, QueueStatus
from app.database.models.station import (
    ChargerStatus,
    ChargingStation,
)
from app.database.models.user import User, UserRole
from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.modules.audit.service import record_audit_log
from app.modules.auth.dependencies import ensure_station_access
from app.modules.queue.schemas import QueueEntryResponse, QueueJoinRequest

QUEUE_CALL_WINDOW_MINUTES = 10


def to_queue_response(entry: ChargingQueueEntry) -> QueueEntryResponse:
    vehicle_label = (
        f"{entry.vehicle.manufacturer} {entry.vehicle.model} ({entry.vehicle.registration_number})"
        if entry.vehicle
        else entry.vehicle_id
    )
    station_name = entry.station.name if entry.station else entry.station_id
    return QueueEntryResponse(
        id=entry.id,
        user_id=entry.user_id,
        vehicle_id=entry.vehicle_id,
        vehicle_label=vehicle_label,
        station_id=entry.station_id,
        station_name=station_name,
        preferred_charger_type=entry.preferred_charger_type,
        status=entry.status,
        position=entry.position,
        joined_at=entry.joined_at,
        called_at=entry.called_at,
        expires_at=entry.expires_at,
    )


def _compact_waiting_positions(db: Session, station_id: str) -> None:
    """Re-number WAITING queue entries at a station cleanly starting from 1."""
    waiting = list(
        db.scalars(
            select(ChargingQueueEntry)
            .where(
                ChargingQueueEntry.station_id == station_id,
                ChargingQueueEntry.status == QueueStatus.WAITING,
            )
            .order_by(ChargingQueueEntry.joined_at.asc(), ChargingQueueEntry.position.asc())
        ).all()
    )
    for idx, entry in enumerate(waiting, start=1):
        entry.position = idx


def expire_stale_called_entries(db: Session, station_id: str) -> int:
    """Expire any CALLED entries whose reservation window has elapsed."""
    now = datetime.now(UTC)
    called_entries = list(
        db.scalars(
            select(ChargingQueueEntry).where(
                ChargingQueueEntry.station_id == station_id,
                ChargingQueueEntry.status == QueueStatus.CALLED,
                ChargingQueueEntry.expires_at.is_not(None),
            )
        ).all()
    )
    expired_count = 0
    for entry in called_entries:
        if entry.expires_at is None:
            continue
        expires_at = (
            entry.expires_at.replace(tzinfo=UTC)
            if entry.expires_at.tzinfo is None
            else entry.expires_at
        )
        if expires_at <= now:
            entry.status = QueueStatus.EXPIRED
            entry.position = 0
            expired_count += 1
    return expired_count


def advance_station_queue(db: Session, station_id: str) -> ChargingQueueEntry | None:
    """
    Assign/call the earliest WAITING entry whose vehicle matches an AVAILABLE
    charger at the station.
    """
    expire_stale_called_entries(db, station_id)

    station = db.scalar(
        select(ChargingStation)
        .options(selectinload(ChargingStation.chargers))
        .where(ChargingStation.id == station_id)
    )
    if station is None or station.operational_status in {
        ChargerStatus.OFFLINE,
        ChargerStatus.MAINTENANCE,
    }:
        return None

    available_chargers = [
        c for c in station.chargers if c.status == ChargerStatus.AVAILABLE
    ]
    if not available_chargers:
        return None

    waiting = list(
        db.scalars(
            select(ChargingQueueEntry)
            .where(
                ChargingQueueEntry.station_id == station_id,
                ChargingQueueEntry.status == QueueStatus.WAITING,
            )
            .order_by(ChargingQueueEntry.position.asc(), ChargingQueueEntry.joined_at.asc())
        ).all()
    )

    now = datetime.now(UTC)
    for entry in waiting:
        vehicle = entry.vehicle or db.get(Vehicle, entry.vehicle_id)
        if vehicle is None:
            continue
        has_matching_available = any(
            c.connector_type == vehicle.connector_type
            and (
                entry.preferred_charger_type is None
                or c.charger_type == entry.preferred_charger_type
            )
            for c in available_chargers
        )
        if has_matching_available:
            entry.status = QueueStatus.CALLED
            entry.position = 0
            entry.called_at = now
            entry.expires_at = now + timedelta(minutes=QUEUE_CALL_WINDOW_MINUTES)
            db.flush()
            _compact_waiting_positions(db, station_id)
            return entry

    return None


def join_station_queue(
    db: Session,
    user: User,
    payload: QueueJoinRequest,
) -> QueueEntryResponse:
    vehicle = db.get(Vehicle, payload.vehicle_id)
    if vehicle is None:
        raise NotFoundException("Vehicle was not found.")
    if user.role != UserRole.ADMIN and vehicle.owner_user_id != user.id:
        raise ForbiddenException("You do not have access to this vehicle.")
    if vehicle.verification_status != VehicleVerificationStatus.VERIFIED:
        raise AppException(
            message="Only Verified vehicles can join a charging queue.",
            status_code=400,
            code="VEHICLE_NOT_VERIFIED",
        )

    station = db.scalar(
        select(ChargingStation)
        .options(selectinload(ChargingStation.chargers))
        .where(ChargingStation.id == payload.station_id)
    )
    if station is None:
        raise NotFoundException("Charging station was not found.")
    if station.operational_status in {
        ChargerStatus.OFFLINE,
        ChargerStatus.MAINTENANCE,
    }:
        raise ConflictException(
            message="Cannot join queue for an offline or maintenance station.",
            code="STATION_UNAVAILABLE",
        )

    compatible_chargers = [
        c
        for c in station.chargers
        if c.connector_type == vehicle.connector_type
        and (
            payload.preferred_charger_type is None
            or c.charger_type == payload.preferred_charger_type
        )
    ]
    if not compatible_chargers:
        raise AppException(
            message="Station has no chargers compatible with your vehicle connector and preference.",
            status_code=400,
            code="CONNECTOR_INCOMPATIBLE",
        )

    # Prevent duplicate active queue entry for user or vehicle at this station
    duplicate = db.scalar(
        select(ChargingQueueEntry).where(
            ChargingQueueEntry.station_id == payload.station_id,
            ChargingQueueEntry.status.in_(
                [QueueStatus.WAITING, QueueStatus.CALLED]
            ),
            (
                (ChargingQueueEntry.user_id == user.id)
                | (ChargingQueueEntry.vehicle_id == vehicle.id)
            ),
        )
    )
    if duplicate is not None:
        raise ConflictException(
            message="An active queue entry already exists at this station.",
            code="DUPLICATE_QUEUE_ENTRY",
        )

    expire_stale_called_entries(db, payload.station_id)

    max_pos = db.scalar(
        select(func.coalesce(func.max(ChargingQueueEntry.position), 0)).where(
            ChargingQueueEntry.station_id == payload.station_id,
            ChargingQueueEntry.status == QueueStatus.WAITING,
        )
    )
    next_position = int(max_pos or 0) + 1

    entry = ChargingQueueEntry(
        user_id=user.id,
        vehicle_id=vehicle.id,
        station_id=station.id,
        preferred_charger_type=payload.preferred_charger_type,
        status=QueueStatus.WAITING,
        position=next_position,
    )
    db.add(entry)
    db.flush()

    # If a compatible charger is already available and nobody is ahead, immediately call
    if next_position == 1:
        advance_station_queue(db, station.id)

    db.commit()
    db.refresh(entry)
    return to_queue_response(entry)


def list_user_queue_entries(db: Session, user: User) -> list[QueueEntryResponse]:
    entries = list(
        db.scalars(
            select(ChargingQueueEntry)
            .where(ChargingQueueEntry.user_id == user.id)
            .order_by(ChargingQueueEntry.joined_at.desc())
        ).all()
    )
    return [to_queue_response(e) for e in entries]


def list_station_queue_entries(
    db: Session, station_id: str
) -> list[QueueEntryResponse]:
    station = db.get(ChargingStation, station_id)
    if station is None:
        raise NotFoundException("Charging station was not found.")
    entries = list(
        db.scalars(
            select(ChargingQueueEntry)
            .where(
                ChargingQueueEntry.station_id == station_id,
                ChargingQueueEntry.status.in_(
                    [QueueStatus.WAITING, QueueStatus.CALLED]
                ),
            )
            .order_by(ChargingQueueEntry.position.asc(), ChargingQueueEntry.joined_at.asc())
        ).all()
    )
    return [to_queue_response(e) for e in entries]


def cancel_queue_entry(
    db: Session, queue_id: str, user: User
) -> QueueEntryResponse:
    entry = db.get(ChargingQueueEntry, queue_id)
    if entry is None:
        raise NotFoundException("Queue entry was not found.")
    if user.role != UserRole.ADMIN and entry.user_id != user.id:
        raise ForbiddenException("You do not have access to this queue entry.")

    if entry.status not in {QueueStatus.WAITING, QueueStatus.CALLED}:
        raise ConflictException(
            message=f"Queue entry in status {entry.status.value} cannot be cancelled.",
            code="INVALID_QUEUE_TRANSITION",
        )

    station_id = entry.station_id
    entry.status = QueueStatus.CANCELLED
    entry.position = 0
    db.flush()
    _compact_waiting_positions(db, station_id)
    advance_station_queue(db, station_id)
    db.commit()
    db.refresh(entry)
    return to_queue_response(entry)


def operator_advance_queue(
    db: Session, station_id: str, user: User
) -> QueueEntryResponse | None:
    ensure_station_access(db=db, current_user=user, station_id=station_id)

    called = advance_station_queue(db, station_id)
    record_audit_log(
        db,
        actor=user,
        action="QUEUE_ADVANCED",
        category=AuditCategory.OPERATIONS,
        resource_type="charging_queue",
        resource_id=called.id if called is not None else station_id,
        station_id=station_id,
        result=AuditResult.SUCCESS,
        detail=(
            f"Called queue entry {called.id} for station {station_id}."
            if called is not None
            else f"No matching waiting entry ready to call at station {station_id}."
        ),
    )
    db.commit()
    if called is None:
        return None
    db.refresh(called)
    return to_queue_response(called)
