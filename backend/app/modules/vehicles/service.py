from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.exceptions import (
    ConflictException,
    ForbiddenException,
    NotFoundException,
)
from app.database.models.user import User, UserRole
from app.database.models.vehicle import Vehicle, VehicleVerificationStatus
from app.modules.vehicles.schemas import (
    VehicleCreateRequest,
    VehicleReviewRequest,
    VehicleUpdateRequest,
)


def _assert_vehicle_access(vehicle: Vehicle, user: User) -> None:
    if user.role == UserRole.ADMIN:
        return
    if vehicle.owner_user_id != user.id:
        raise ForbiddenException("You do not have access to this vehicle.")


def list_user_vehicles(db: Session, user: User) -> list[Vehicle]:
    stmt = (
        select(Vehicle)
        .where(Vehicle.owner_user_id == user.id)
        .order_by(Vehicle.created_at.desc())
    )
    return list(db.scalars(stmt).all())


def get_vehicle_for_user(db: Session, vehicle_id: str, user: User) -> Vehicle:
    vehicle = db.get(Vehicle, vehicle_id)
    if vehicle is None:
        raise NotFoundException("Vehicle was not found.")
    _assert_vehicle_access(vehicle, user)
    return vehicle


def create_vehicle(
    db: Session,
    user: User,
    payload: VehicleCreateRequest,
) -> Vehicle:
    now = datetime.now(UTC)
    status = (
        VehicleVerificationStatus.SUBMITTED
        if payload.submit_immediately
        else VehicleVerificationStatus.DRAFT
    )

    vehicle = Vehicle(
        owner_user_id=user.id,
        manufacturer=payload.manufacturer,
        model=payload.model,
        registration_number=payload.registration_number,
        vehicle_type=payload.vehicle_type,
        year_of_manufacture=payload.year_of_manufacture,
        battery_capacity_kwh=payload.battery_capacity_kwh,
        connector_type=payload.connector_type,
        max_charging_power_kw=payload.max_charging_power_kw,
        battery_health_percent=payload.battery_health_percent,
        additional_details=payload.additional_details,
        owner_name=payload.owner_name,
        ownership_type=payload.ownership_type,
        documents_count=payload.documents_count,
        verification_status=status,
        submitted_at=now if payload.submit_immediately else None,
        review_note=(
            "Submitted in application demo verification workflow."
            if payload.submit_immediately
            else "Saved as draft."
        ),
    )

    db.add(vehicle)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise ConflictException(
            message="You already have a vehicle registered with this registration number.",
            code="DUPLICATE_VEHICLE_REGISTRATION",
        ) from exc
    db.refresh(vehicle)
    return vehicle


def update_vehicle(
    db: Session,
    vehicle_id: str,
    user: User,
    payload: VehicleUpdateRequest,
) -> Vehicle:
    vehicle = get_vehicle_for_user(db, vehicle_id, user)
    updates = payload.model_dump(exclude_unset=True)

    critical_fields = {
        "manufacturer",
        "model",
        "registration_number",
        "vehicle_type",
        "year_of_manufacture",
        "battery_capacity_kwh",
        "connector_type",
        "max_charging_power_kw",
        "owner_name",
        "ownership_type",
    }
    critical_changed = any(
        field in updates and getattr(vehicle, field) != updates[field]
        for field in critical_fields
    )

    for field, value in updates.items():
        setattr(vehicle, field, value)

    if (
        vehicle.verification_status == VehicleVerificationStatus.VERIFIED
        and critical_changed
    ) or vehicle.verification_status == VehicleVerificationStatus.REJECTED:
        vehicle.verification_status = VehicleVerificationStatus.SUBMITTED
        vehicle.submitted_at = datetime.now(UTC)
        vehicle.review_note = (
            "Identity or technical specifications modified; re-submitted for verification."
        )

    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise ConflictException(
            message="Another vehicle on your account already uses this registration number.",
            code="DUPLICATE_VEHICLE_REGISTRATION",
        ) from exc

    db.refresh(vehicle)
    return vehicle


def submit_vehicle_for_verification(
    db: Session,
    vehicle_id: str,
    user: User,
) -> Vehicle:
    vehicle = get_vehicle_for_user(db, vehicle_id, user)
    if vehicle.verification_status not in {
        VehicleVerificationStatus.DRAFT,
        VehicleVerificationStatus.REJECTED,
    }:
        raise ConflictException(
            message=f"Vehicle in status {vehicle.verification_status.value} cannot be submitted.",
            code="INVALID_VEHICLE_STATE",
        )

    vehicle.verification_status = VehicleVerificationStatus.SUBMITTED
    vehicle.submitted_at = datetime.now(UTC)
    vehicle.review_note = "Submitted in application demo verification workflow."
    db.commit()
    db.refresh(vehicle)
    return vehicle


def review_vehicle_verification(
    db: Session,
    vehicle_id: str,
    payload: VehicleReviewRequest,
    actor: User | None = None,
) -> Vehicle:
    vehicle = db.get(Vehicle, vehicle_id)
    if vehicle is None:
        raise NotFoundException("Vehicle was not found.")

    if vehicle.verification_status == VehicleVerificationStatus.DRAFT:
        raise ConflictException(
            message="Draft vehicles must be submitted before review.",
            code="INVALID_VEHICLE_STATE",
        )

    vehicle.verification_status = payload.decision
    vehicle.review_note = payload.review_note or (
        f"Marked {payload.decision.value} in application workflow."
    )
    if actor is not None:
        from app.database.models.audit import AuditCategory, AuditResult
        from app.modules.audit.service import record_audit_log

        record_audit_log(
            db,
            actor=actor,
            action="VEHICLE_REVIEWED",
            category=AuditCategory.ADMIN,
            resource_type="vehicle",
            resource_id=vehicle.id,
            result=AuditResult.SUCCESS,
            detail=f"Updated vehicle verification status to {payload.decision.value}.",
        )
    db.commit()
    db.refresh(vehicle)
    return vehicle


def delete_vehicle(db: Session, vehicle_id: str, user: User) -> None:
    vehicle = get_vehicle_for_user(db, vehicle_id, user)
    db.delete(vehicle)
    db.commit()

