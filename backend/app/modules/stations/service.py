from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.core.exceptions import (
    ConflictException,
    ForbiddenException,
    NotFoundException,
)
from app.database.models.audit import AuditCategory, AuditResult
from app.database.models.session import ChargingSession, SessionStatus
from app.database.models.station import (
    Charger,
    ChargerStatus,
    ChargerType,
    ChargingStation,
)
from app.database.models.user import User, UserRole
from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.modules.audit.service import record_audit_log
from app.modules.auth.dependencies import ensure_station_access
from app.modules.stations.schemas import (
    ChargerResponse,
    StationCompatibilityResponse,
    StationResponse,
)


def compute_station_compatibility(
    station: ChargingStation,
    vehicle: Vehicle,
) -> StationCompatibilityResponse:
    """Calculate connector compatibility server-side between a vehicle and station."""
    matching = [
        c for c in station.chargers if c.connector_type == vehicle.connector_type
    ]
    available_matching = [
        c for c in matching if c.status == ChargerStatus.AVAILABLE
    ]
    vehicle_verified = (
        vehicle.verification_status == VehicleVerificationStatus.VERIFIED
    )
    station_connectors = sorted({c.connector_type for c in station.chargers})
    suffix = (
        ""
        if vehicle_verified
        else " (Vehicle unverified: compatibility preview only; cannot initiate sessions.)"
    )

    if not matching:
        return StationCompatibilityResponse(
            status="incompatible",
            label="No compatible connector",
            matching_chargers_count=0,
            available_matching_chargers_count=0,
            vehicle_verified=vehicle_verified,
            note=(
                f"Requires {vehicle.connector_type}; station provides "
                f"{', '.join(station_connectors)}.{suffix}"
            ),
        )

    if available_matching and station.operational_status not in {
        ChargerStatus.OFFLINE,
        ChargerStatus.MAINTENANCE,
    }:
        return StationCompatibilityResponse(
            status="compatible",
            label="Compatible",
            matching_chargers_count=len(matching),
            available_matching_chargers_count=len(available_matching),
            vehicle_verified=vehicle_verified,
            note=(
                f"{len(available_matching)} of {len(matching)} "
                f"{vehicle.connector_type} charger(s) available.{suffix}"
            ),
        )

    return StationCompatibilityResponse(
        status="partial",
        label="Partially compatible",
        matching_chargers_count=len(matching),
        available_matching_chargers_count=0,
        vehicle_verified=vehicle_verified,
        note=(
            f"Has {len(matching)} {vehicle.connector_type} charger(s), "
            f"but none are currently Available.{suffix}"
        ),
    )


def serialize_station(
    station: ChargingStation,
    vehicle: Vehicle | None = None,
) -> StationResponse:
    chargers = list(station.chargers)
    available_count = sum(
        1 for c in chargers if c.status == ChargerStatus.AVAILABLE
    )
    max_power = max(
        (c.power_kw for c in chargers),
        default=Decimal("0.00"),
    )
    connectors = sorted({c.connector_type for c in chargers})
    prices = [
        p
        for p in (station.ac_price_per_kwh, station.dc_price_per_kwh)
        if p is not None
    ]
    starting_price = min(prices) if prices else Decimal("0.00")

    compatibility = (
        compute_station_compatibility(station, vehicle)
        if vehicle is not None
        else None
    )

    return StationResponse(
        id=station.id,
        name=station.name,
        operator=station.operator,
        address=station.address,
        city=station.city,
        locality=station.locality,
        latitude=station.latitude,
        longitude=station.longitude,
        description=station.description,
        operational_status=station.operational_status,
        operating_hours_mode=station.operating_hours_mode,
        operating_hours_label=station.operating_hours_label,
        ac_price_per_kwh=station.ac_price_per_kwh,
        dc_price_per_kwh=station.dc_price_per_kwh,
        starting_price_per_kwh=starting_price,
        amenities=list(station.amenities),
        rating=station.rating,
        is_demo=station.is_demo,
        charger_count=len(chargers),
        available_charger_count=available_count,
        max_power_kw=max_power,
        connector_types=connectors,
        chargers=[ChargerResponse.model_validate(c) for c in chargers],
        compatibility=compatibility,
        created_at=station.created_at,
        updated_at=station.updated_at,
    )


def _resolve_vehicle_if_provided(
    db: Session,
    vehicle_id: str | None,
    current_user: User,
) -> Vehicle | None:
    if not vehicle_id:
        return None
    vehicle = db.get(Vehicle, vehicle_id)
    if vehicle is None:
        raise NotFoundException("Vehicle was not found.")
    if current_user.role != UserRole.ADMIN and vehicle.owner_user_id != current_user.id:
        raise ForbiddenException("You do not have access to this vehicle.")
    return vehicle


def list_stations_filtered(
    db: Session,
    current_user: User,
    q: str | None = None,
    city: str | None = None,
    locality: str | None = None,
    connector: str | None = None,
    charger_type: ChargerType | None = None,
    min_power_kw: Decimal | None = None,
    max_power_kw: Decimal | None = None,
    status: ChargerStatus | None = None,
    max_price: Decimal | None = None,
    vehicle_id: str | None = None,
    compatible_only: bool = False,
) -> list[StationResponse]:
    vehicle = _resolve_vehicle_if_provided(db, vehicle_id, current_user)

    stmt = (
        select(ChargingStation)
        .options(selectinload(ChargingStation.chargers))
        .order_by(ChargingStation.id)
    )

    if city:
        stmt = stmt.where(ChargingStation.city.ilike(city.strip()))
    if locality:
        stmt = stmt.where(ChargingStation.locality.ilike(locality.strip()))
    if status is not None:
        stmt = stmt.where(ChargingStation.operational_status == status)

    stations = list(db.scalars(stmt).all())
    query_lower = q.strip().lower() if q else ""

    results: list[StationResponse] = []
    for station in stations:
        if query_lower:
            haystack = (
                f"{station.id} {station.name} {station.city} "
                f"{station.locality} {station.address}"
            ).lower()
            if query_lower not in haystack:
                continue

        chargers = station.chargers
        if connector and not any(c.connector_type == connector for c in chargers):
            continue
        if charger_type is not None and not any(
            c.charger_type == charger_type for c in chargers
        ):
            continue
        if min_power_kw is not None and not any(
            c.power_kw >= min_power_kw for c in chargers
        ):
            continue
        if max_power_kw is not None and not any(
            c.power_kw <= max_power_kw for c in chargers
        ):
            continue

        serialized = serialize_station(station, vehicle=vehicle)
        if max_price is not None and serialized.starting_price_per_kwh > max_price:
            continue
        if compatible_only and vehicle is not None:
            if (
                serialized.compatibility is None
                or serialized.compatibility.status == "incompatible"
            ):
                continue

        results.append(serialized)

    return results


def get_station_detail(
    db: Session,
    station_id: str,
    current_user: User,
    vehicle_id: str | None = None,
) -> StationResponse:
    vehicle = _resolve_vehicle_if_provided(db, vehicle_id, current_user)
    stmt = (
        select(ChargingStation)
        .options(selectinload(ChargingStation.chargers))
        .where(ChargingStation.id == station_id)
    )
    station = db.scalar(stmt)
    if station is None:
        raise NotFoundException("Charging station was not found.")
    return serialize_station(station, vehicle=vehicle)


def get_station_chargers(db: Session, station_id: str) -> list[ChargerResponse]:
    station = db.get(ChargingStation, station_id)
    if station is None:
        raise NotFoundException("Charging station was not found.")
    chargers = db.scalars(
        select(Charger)
        .where(Charger.station_id == station_id)
        .order_by(Charger.id)
    ).all()
    return [ChargerResponse.model_validate(c) for c in chargers]


def update_charger_status(
    db: Session,
    station_id: str,
    charger_id: str,
    new_status: ChargerStatus,
    current_user: User,
) -> ChargerResponse:
    ensure_station_access(db=db, current_user=current_user, station_id=station_id)

    charger = db.scalar(
        select(Charger).where(
            Charger.id == charger_id,
            Charger.station_id == station_id,
        )
    )
    if charger is None:
        raise NotFoundException("Charger was not found at this station.")

    if new_status == ChargerStatus.OCCUPIED:
        raise ConflictException(
            message="Chargers cannot be manually marked OCCUPIED outside an active charging session.",
            code="INVALID_CHARGER_STATUS_TRANSITION",
        )

    active_session = db.scalar(
        select(ChargingSession).where(
            ChargingSession.charger_id == charger.id,
            ChargingSession.status.in_(
                [SessionStatus.AUTHORIZED, SessionStatus.ACTIVE, SessionStatus.PAUSED]
            ),
        )
    )
    if active_session is not None and new_status != charger.status:
        raise ConflictException(
            message="Cannot change operational status while a charging session holds this bay.",
            code="CHARGER_HAS_ACTIVE_SESSION",
        )

    previous_status = charger.status
    charger.status = new_status
    db.flush()

    record_audit_log(
        db,
        actor=current_user,
        action="CHARGER_STATUS_UPDATED",
        category=AuditCategory.OPERATIONS,
        resource_type="charger",
        resource_id=charger.id,
        station_id=station_id,
        result=AuditResult.SUCCESS,
        detail=f"Charger {charger.id} status changed from {previous_status.value} to {new_status.value}.",
    )

    station = db.scalar(
        select(ChargingStation)
        .options(selectinload(ChargingStation.chargers))
        .where(ChargingStation.id == station_id)
    )
    if station is not None and station.operational_status not in {
        ChargerStatus.OFFLINE,
        ChargerStatus.MAINTENANCE,
    }:
        if any(c.status == ChargerStatus.AVAILABLE for c in station.chargers):
            station.operational_status = ChargerStatus.AVAILABLE
        elif any(c.status == ChargerStatus.OCCUPIED for c in station.chargers):
            station.operational_status = ChargerStatus.OCCUPIED

    db.commit()
    db.refresh(charger)
    return ChargerResponse.model_validate(charger)

