import uuid
from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from sqlalchemy import (
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Integer,
    Numeric,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.database.models.user import utcnow


class VehicleVerificationStatus(StrEnum):
    DRAFT = "DRAFT"
    SUBMITTED = "SUBMITTED"
    UNDER_REVIEW = "UNDER_REVIEW"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"


class Vehicle(Base):
    """Registered EV belonging to an EVSafeInfra user."""

    __tablename__ = "vehicles"
    __table_args__ = (
        UniqueConstraint(
            "owner_user_id",
            "registration_number",
            name="uq_vehicles_owner_reg",
        ),
    )

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    owner_user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    manufacturer: Mapped[str] = mapped_column(String(80), nullable=False)
    model: Mapped[str] = mapped_column(String(100), nullable=False)
    registration_number: Mapped[str] = mapped_column(
        String(32), nullable=False, index=True
    )
    vehicle_type: Mapped[str] = mapped_column(String(40), nullable=False)
    year_of_manufacture: Mapped[int] = mapped_column(Integer, nullable=False)
    battery_capacity_kwh: Mapped[Decimal] = mapped_column(
        Numeric(8, 2), nullable=False
    )
    connector_type: Mapped[str] = mapped_column(
        String(32), nullable=False, index=True
    )
    max_charging_power_kw: Mapped[Decimal] = mapped_column(
        Numeric(8, 2), nullable=False
    )
    battery_health_percent: Mapped[int | None] = mapped_column(Integer, nullable=True)
    additional_details: Mapped[str | None] = mapped_column(String(300), nullable=True)
    owner_name: Mapped[str] = mapped_column(String(100), nullable=False)
    ownership_type: Mapped[str] = mapped_column(String(40), nullable=False)
    documents_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    verification_status: Mapped[VehicleVerificationStatus] = mapped_column(
        SAEnum(VehicleVerificationStatus, native_enum=False, length=24),
        nullable=False,
        default=VehicleVerificationStatus.DRAFT,
        index=True,
    )
    review_note: Mapped[str | None] = mapped_column(String(300), nullable=True)
    submitted_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )

    owner = relationship("User", lazy="joined")

