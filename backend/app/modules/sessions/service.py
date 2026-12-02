from datetime import UTC, datetime
from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.exceptions import (
    AppException,
    ConflictException,
    ForbiddenException,
    NotFoundException,
)
from app.database.models.queue import ChargingQueueEntry, QueueStatus
from app.database.models.session import ChargingSession, SessionStatus
from app.database.models.station import (
    Charger,
    ChargerStatus,
    ChargerType,
    ChargingStation,
)
from app.database.models.user import User, UserRole
from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.modules.billing.service import (
    ENERGY_QUANT,
    calculate_energy_charge,
    create_simulated_transaction_for_session,
)
from app.modules.queue.service import advance_station_queue
from app.modules.sessions.schemas import SessionCreateRequest, SessionResponse

OPEN_SESSION_STATUSES = (
    SessionStatus.REQUESTED,
    SessionStatus.QUEUED,
    SessionStatus.AUTHORIZED,
    SessionStatus.ACTIVE,
    SessionStatus.PAUSED,
)

VALID_SESSION_TRANSITIONS: dict[SessionStatus, set[SessionStatus]] = {
    SessionStatus.REQUESTED: {
        SessionStatus.AUTHORIZED,
        SessionStatus.QUEUED,
        SessionStatus.CANCELLED,
        SessionStatus.FAILED,
    },
    SessionStatus.QUEUED: {
        SessionStatus.AUTHORIZED,
        SessionStatus.CANCELLED,
        SessionStatus.FAILED,
    },
    SessionStatus.AUTHORIZED: {
        SessionStatus.ACTIVE,
        SessionStatus.CANCELLED,
        SessionStatus.FAILED,
    },
    SessionStatus.ACTIVE: {
        SessionStatus.PAUSED,
        SessionStatus.COMPLETED,
        SessionStatus.FAILED,
    },
    SessionStatus.PAUSED: {
        SessionStatus.ACTIVE,
        SessionStatus.COMPLETED,
        SessionStatus.CANCELLED,
        SessionStatus.FAILED,
    },
    SessionStatus.COMPLETED: set(),
    SessionStatus.CANCELLED: set(),
    SessionStatus.FAILED: set(),
}


def _effective_power_kw(charger: Charger, vehicle: Vehicle) -> Decimal:
    return min(Decimal(charger.power_kw), Decimal(vehicle.max_charging_power_kw))


def to_session_response(session: ChargingSession) -> SessionResponse:
    vehicle = session.vehicle
    station = session.station
    charger = session.charger
    effective_power = (
        _effective_power_kw(charger, vehicle)
        if charger is not None and vehicle is not None
        else Decimal("0.00")
    )
    vehicle_label = (
        f"{vehicle.manufacturer} {vehicle.model} ({vehicle.registration_number})"
        if vehicle is not None
        else session.vehicle_id
    )
    return SessionResponse(
        id=session.id,
        user_id=session.user_id,
        vehicle_id=session.vehicle_id,
        vehicle_label=vehicle_label,
        station_id=session.station_id,
        station_name=station.name if station else session.station_id,
        charger_id=session.charger_id,
        charger_name=charger.charger_name if charger else session.charger_id,
        connector_type=charger.connector_type if charger else "Unknown",
        charger_power_kw=charger.power_kw if charger else Decimal("0.00"),
        effective_power_kw=effective_power,
        status=session.status,
        start_time=session.start_time,
        end_time=session.end_time,
        accumulated_active_seconds=session.accumulated_active_seconds,
        energy_consumed_kwh=session.energy_consumed_kwh,
        rate_per_kwh=session.rate_per_kwh,
        estimated_cost=session.estimated_cost,
        final_cost=session.final_cost,
        is_simulated=session.is_simulated,
        created_at=session.created_at,
        updated_at=session.updated_at,
    )


def _assert_transition(
    current: SessionStatus,
    target: SessionStatus,
) -> None:
    if target not in VALID_SESSION_TRANSITIONS.get(current, set()):
        raise ConflictException(
            message=f"Invalid charging session transition from {current.value} to {target.value}.",
            code="INVALID_SESSION_TRANSITION",
        )


def _assert_session_owner(session: ChargingSession, user: User) -> None:
    if user.role == UserRole.ADMIN:
        return
    if session.user_id != user.id:
        raise ForbiddenException("You do not have access to this charging session.")


def _resolve_station_rate(station: ChargingStation, charger: Charger) -> Decimal:
    if charger.charger_type == ChargerType.AC:
        if station.ac_price_per_kwh is None:
            raise AppException(
                message="Station AC tariff is not configured.",
                status_code=400,
                code="TARIFF_MISSING",
            )
        return Decimal(station.ac_price_per_kwh)
    if station.dc_price_per_kwh is None:
        raise AppException(
            message="Station DC tariff is not configured.",
            status_code=400,
            code="TARIFF_MISSING",
        )
    return Decimal(station.dc_price_per_kwh)


def _sync_active_session_metering(
    session: ChargingSession,
    settings: Settings,
    forced_simulated_seconds: int = 0,
) -> None:
    """
    Deterministically compute energy progression while a session is ACTIVE.
    Energy (kWh) = Effective Power (kW) * Simulated Time (seconds) / 3600.
    """
    if session.status != SessionStatus.ACTIVE:
        return

    now = datetime.now(UTC)
    elapsed_real_seconds = 0
    if session.last_metered_at is not None:
        last_ts = (
            session.last_metered_at.replace(tzinfo=UTC)
            if session.last_metered_at.tzinfo is None
            else session.last_metered_at
        )
        elapsed_real_seconds = max(0, int((now - last_ts).total_seconds()))

    sim_seconds = (
        elapsed_real_seconds * settings.SIMULATION_TIME_SCALE
    ) + forced_simulated_seconds

    if sim_seconds <= 0:
        session.last_metered_at = now
        return

    charger = session.charger
    vehicle = session.vehicle
    if charger is None or vehicle is None:
        return

    effective_power = _effective_power_kw(charger, vehicle)
    increment_kwh = (
        effective_power * Decimal(sim_seconds) / Decimal(3600)
    ).quantize(ENERGY_QUANT, rounding=ROUND_HALF_UP)

    max_capacity = Decimal(vehicle.battery_capacity_kwh).quantize(
        ENERGY_QUANT, rounding=ROUND_HALF_UP
    )
    next_energy = min(
        max_capacity,
        (Decimal(session.energy_consumed_kwh) + increment_kwh).quantize(
            ENERGY_QUANT, rounding=ROUND_HALF_UP
        ),
    )

    session.accumulated_active_seconds += sim_seconds
    session.energy_consumed_kwh = next_energy
    session.estimated_cost = calculate_energy_charge(
        next_energy, Decimal(session.rate_per_kwh)
    )
    session.last_metered_at = now


def _release_charger_and_advance_queue(
    db: Session,
    session: ChargingSession,
) -> None:
    charger = db.get(Charger, session.charger_id)
    if charger is not None and charger.status == ChargerStatus.OCCUPIED:
        charger.status = ChargerStatus.AVAILABLE

    station = db.get(ChargingStation, session.station_id)
    if station is not None and station.operational_status not in {
        ChargerStatus.OFFLINE,
        ChargerStatus.MAINTENANCE,
    }:
        station.operational_status = ChargerStatus.AVAILABLE

    db.flush()
    advance_station_queue(db, session.station_id)


def create_charging_session(
    db: Session,
    user: User,
    payload: SessionCreateRequest,
    settings: Settings,
) -> SessionResponse:
    if payload.idempotency_key:
        existing_idempotent = db.scalar(
            select(ChargingSession).where(
                ChargingSession.user_id == user.id,
                ChargingSession.idempotency_key == payload.idempotency_key,
            )
        )
        if existing_idempotent is not None:
            return to_session_response(existing_idempotent)

    vehicle = db.get(Vehicle, payload.vehicle_id)
    if vehicle is None:
        raise NotFoundException("Vehicle was not found.")
    if user.role != UserRole.ADMIN and vehicle.owner_user_id != user.id:
        raise ForbiddenException("You do not have access to this vehicle.")
    if vehicle.verification_status != VehicleVerificationStatus.VERIFIED:
        raise AppException(
            message="Vehicle must be Verified before initiating a charging session.",
            status_code=400,
            code="VEHICLE_NOT_VERIFIED",
        )

    station = db.get(ChargingStation, payload.station_id)
    if station is None:
        raise NotFoundException("Charging station was not found.")
    if station.operational_status in {
        ChargerStatus.OFFLINE,
        ChargerStatus.MAINTENANCE,
    }:
        raise ConflictException(
            message="Charging station is not operational.",
            code="STATION_UNAVAILABLE",
        )

    charger = db.scalar(
        select(Charger).where(
            Charger.id == payload.charger_id,
            Charger.station_id == payload.station_id,
        )
    )
    if charger is None:
        raise NotFoundException("Charger was not found at this station.")
    if charger.status in {ChargerStatus.OFFLINE, ChargerStatus.MAINTENANCE}:
        raise ConflictException(
            message=f"Charger is currently {charger.status.value}.",
            code="CHARGER_UNAVAILABLE",
        )
    if charger.status != ChargerStatus.AVAILABLE:
        raise ConflictException(
            message="Charger is currently occupied.",
            code="CHARGER_OCCUPIED",
        )
    if charger.connector_type != vehicle.connector_type:
        raise AppException(
            message=(
                f"Vehicle connector ({vehicle.connector_type}) is incompatible "
                f"with charger connector ({charger.connector_type})."
            ),
            status_code=400,
            code="CONNECTOR_INCOMPATIBLE",
        )

    # Prevent multiple open sessions for the same vehicle or charger
    existing_vehicle_session = db.scalar(
        select(ChargingSession).where(
            ChargingSession.vehicle_id == vehicle.id,
            ChargingSession.status.in_(OPEN_SESSION_STATUSES),
        )
    )
    if existing_vehicle_session is not None:
        raise ConflictException(
            message="This vehicle already has an open charging session.",
            code="DUPLICATE_ACTIVE_SESSION",
        )

    existing_charger_session = db.scalar(
        select(ChargingSession).where(
            ChargingSession.charger_id == charger.id,
            ChargingSession.status.in_(OPEN_SESSION_STATUSES),
        )
    )
    if existing_charger_session is not None:
        raise ConflictException(
            message="This charger already has an open charging session.",
            code="CHARGER_OCCUPIED",
        )

    # Atomic conditional reservation to guard against concurrent starts
    reserve_result = db.execute(
        update(Charger)
        .where(
            Charger.id == charger.id,
            Charger.status == ChargerStatus.AVAILABLE,
        )
        .values(status=ChargerStatus.OCCUPIED)
    )
    if reserve_result.rowcount != 1:
        db.rollback()
        raise ConflictException(
            message="Charger was reserved by another session.",
            code="CHARGER_OCCUPIED",
        )

    rate_per_kwh = _resolve_station_rate(station, charger)
    now = datetime.now(UTC)

    session = ChargingSession(
        user_id=user.id,
        vehicle_id=vehicle.id,
        station_id=station.id,
        charger_id=charger.id,
        status=(
            SessionStatus.ACTIVE
            if payload.start_immediately
            else SessionStatus.AUTHORIZED
        ),
        idempotency_key=payload.idempotency_key,
        start_time=now if payload.start_immediately else None,
        last_metered_at=now if payload.start_immediately else None,
        energy_consumed_kwh=Decimal("0.0000"),
        rate_per_kwh=rate_per_kwh,
        estimated_cost=Decimal("0.00"),
        is_simulated=True,
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    return to_session_response(session)


def create_session_from_called_queue(
    db: Session,
    queue_id: str,
    user: User,
    settings: Settings,
) -> SessionResponse:
    entry = db.get(ChargingQueueEntry, queue_id)
    if entry is None:
        raise NotFoundException("Queue entry was not found.")
    if user.role != UserRole.ADMIN and entry.user_id != user.id:
        raise ForbiddenException("You do not have access to this queue entry.")
    if entry.status != QueueStatus.CALLED:
        raise ConflictException(
            message="Only CALLED queue entries can start a charging session.",
            code="QUEUE_NOT_CALLED",
        )

    vehicle = db.get(Vehicle, entry.vehicle_id)
    if vehicle is None:
        raise NotFoundException("Vehicle was not found.")

    chargers = list(
        db.scalars(
            select(Charger).where(
                Charger.station_id == entry.station_id,
                Charger.connector_type == vehicle.connector_type,
                Charger.status == ChargerStatus.AVAILABLE,
            )
        ).all()
    )
    if entry.preferred_charger_type is not None:
        chargers = [
            c for c in chargers if c.charger_type == entry.preferred_charger_type
        ]

    if not chargers:
        raise ConflictException(
            message="No matching charger is currently available.",
            code="CHARGER_UNAVAILABLE",
        )

    chosen_charger = chargers[0]
    session_response = create_charging_session(
        db=db,
        user=user,
        payload=SessionCreateRequest(
            vehicle_id=entry.vehicle_id,
            station_id=entry.station_id,
            charger_id=chosen_charger.id,
            start_immediately=True,
        ),
        settings=settings,
    )

    entry.status = QueueStatus.SERVED
    entry.position = 0
    db.commit()
    return session_response


def start_session(
    db: Session,
    session_id: str,
    user: User,
    settings: Settings,
) -> SessionResponse:
    session = db.get(ChargingSession, session_id)
    if session is None:
        raise NotFoundException("Charging session was not found.")
    _assert_session_owner(session, user)
    _assert_transition(session.status, SessionStatus.ACTIVE)

    now = datetime.now(UTC)
    session.status = SessionStatus.ACTIVE
    if session.start_time is None:
        session.start_time = now
    session.last_metered_at = now
    db.commit()
    db.refresh(session)
    return to_session_response(session)


def pause_session(
    db: Session,
    session_id: str,
    user: User,
    settings: Settings,
) -> SessionResponse:
    session = db.get(ChargingSession, session_id)
    if session is None:
        raise NotFoundException("Charging session was not found.")
    _assert_session_owner(session, user)
    _assert_transition(session.status, SessionStatus.PAUSED)

    _sync_active_session_metering(session, settings)
    session.status = SessionStatus.PAUSED
    session.last_metered_at = None
    db.commit()
    db.refresh(session)
    return to_session_response(session)


def resume_session(
    db: Session,
    session_id: str,
    user: User,
) -> SessionResponse:
    session = db.get(ChargingSession, session_id)
    if session is None:
        raise NotFoundException("Charging session was not found.")
    _assert_session_owner(session, user)
    _assert_transition(session.status, SessionStatus.ACTIVE)

    session.status = SessionStatus.ACTIVE
    session.last_metered_at = datetime.now(UTC)
    db.commit()
    db.refresh(session)
    return to_session_response(session)


def tick_session_simulation(
    db: Session,
    session_id: str,
    user: User,
    settings: Settings,
) -> SessionResponse:
    """
    Advance an ACTIVE simulated charging session by one server-controlled
    simulation interval (`SIMULATION_INTERVAL_SECONDS * SIMULATION_TIME_SCALE`).
    """
    session = db.get(ChargingSession, session_id)
    if session is None:
        raise NotFoundException("Charging session was not found.")
    _assert_session_owner(session, user)
    if session.status != SessionStatus.ACTIVE:
        raise ConflictException(
            message="Simulation can only advance on an ACTIVE charging session.",
            code="SESSION_NOT_ACTIVE",
        )

    step_seconds = (
        settings.SIMULATION_INTERVAL_SECONDS * settings.SIMULATION_TIME_SCALE
    )
    _sync_active_session_metering(
        session,
        settings,
        forced_simulated_seconds=step_seconds,
    )
    db.commit()
    db.refresh(session)
    return to_session_response(session)


def complete_session(
    db: Session,
    session_id: str,
    user: User,
    settings: Settings,
) -> SessionResponse:
    session = db.get(ChargingSession, session_id)
    if session is None:
        raise NotFoundException("Charging session was not found.")
    _assert_session_owner(session, user)
    _assert_transition(session.status, SessionStatus.COMPLETED)

    _sync_active_session_metering(session, settings)
    session.status = SessionStatus.COMPLETED
    session.end_time = datetime.now(UTC)
    session.last_metered_at = None

    create_simulated_transaction_for_session(db, session)
    _release_charger_and_advance_queue(db, session)

    db.commit()
    db.refresh(session)
    return to_session_response(session)


def cancel_session(
    db: Session,
    session_id: str,
    user: User,
) -> SessionResponse:
    session = db.get(ChargingSession, session_id)
    if session is None:
        raise NotFoundException("Charging session was not found.")
    _assert_session_owner(session, user)
    _assert_transition(session.status, SessionStatus.CANCELLED)

    session.status = SessionStatus.CANCELLED
    session.end_time = datetime.now(UTC)
    session.last_metered_at = None
    _release_charger_and_advance_queue(db, session)

    db.commit()
    db.refresh(session)
    return to_session_response(session)


def get_active_session(
    db: Session,
    user: User,
    settings: Settings,
) -> SessionResponse | None:
    session = db.scalar(
        select(ChargingSession)
        .where(
            ChargingSession.user_id == user.id,
            ChargingSession.status.in_(
                [
                    SessionStatus.AUTHORIZED,
                    SessionStatus.ACTIVE,
                    SessionStatus.PAUSED,
                ]
            ),
        )
        .order_by(ChargingSession.created_at.desc())
    )
    if session is None:
        return None
    if session.status == SessionStatus.ACTIVE:
        _sync_active_session_metering(session, settings)
        db.commit()
        db.refresh(session)
    return to_session_response(session)


def list_user_sessions(
    db: Session,
    user: User,
    settings: Settings,
) -> list[SessionResponse]:
    sessions = list(
        db.scalars(
            select(ChargingSession)
            .where(ChargingSession.user_id == user.id)
            .order_by(ChargingSession.created_at.desc())
        ).all()
    )
    mutated = False
    for session in sessions:
        if session.status == SessionStatus.ACTIVE:
            _sync_active_session_metering(session, settings)
            mutated = True
    if mutated:
        db.commit()
    return [to_session_response(s) for s in sessions]


def get_session_detail(
    db: Session,
    session_id: str,
    user: User,
    settings: Settings,
) -> SessionResponse:
    session = db.get(ChargingSession, session_id)
    if session is None:
        raise NotFoundException("Charging session was not found.")
    _assert_session_owner(session, user)
    if session.status == SessionStatus.ACTIVE:
        _sync_active_session_metering(session, settings)
        db.commit()
        db.refresh(session)
    return to_session_response(session)

