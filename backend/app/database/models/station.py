import uuid
from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum as SAEnum,
    Float,
    ForeignKey,
    JSON,
    Numeric,
    String,
    Text,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.database.models.user import utcnow


class ChargerType(StrEnum):
    AC = "AC"
    DC = "DC"


class ChargerStatus(StrEnum):
    AVAILABLE = "AVAILABLE"
    OCCUPIED = "OCCUPIED"
    OFFLINE = "OFFLINE"
    MAINTENANCE = "MAINTENANCE"


class ChargingStation(Base):
    """Demo or operational EV charging station."""

    __tablename__ = "charging_stations"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    operator: Mapped[str] = mapped_column(String(120), nullable=False)
    address: Mapped[str] = mapped_column(String(255), nullable=False)
    city: Mapped[str] = mapped_column(String(80), nullable=False, index=True)
    locality: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    description: Mapped[str] = mapped_column(Text, nullable=False)
    operational_status: Mapped[ChargerStatus] = mapped_column(
        SAEnum(ChargerStatus, native_enum=False, length=24),
        nullable=False,
        default=ChargerStatus.AVAILABLE,
        index=True,
    )
    operating_hours_mode: Mapped[str] = mapped_column(String(24), nullable=False)
    operating_hours_label: Mapped[str] = mapped_column(String(120), nullable=False)
    ac_price_per_kwh: Mapped[Decimal | None] = mapped_column(
        Numeric(8, 2), nullable=True
    )
    dc_price_per_kwh: Mapped[Decimal | None] = mapped_column(
        Numeric(8, 2), nullable=True
    )
    amenities: Mapped[list[str]] = mapped_column(JSON, nullable=False, default=list)
    rating: Mapped[float | None] = mapped_column(Float, nullable=True)
    is_demo: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )

    chargers: Mapped[list["Charger"]] = relationship(
        back_populates="station",
        cascade="all, delete-orphan",
        order_by="Charger.id",
    )


class Charger(Base):
    """Individual EV charging unit belonging to a ChargingStation."""

    __tablename__ = "chargers"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    station_id: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("charging_stations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    charger_name: Mapped[str] = mapped_column(String(100), nullable=False)
    charger_type: Mapped[ChargerType] = mapped_column(
        SAEnum(ChargerType, native_enum=False, length=8),
        nullable=False,
        index=True,
    )
    power_kw: Mapped[Decimal] = mapped_column(Numeric(8, 2), nullable=False)
    connector_type: Mapped[str] = mapped_column(
        String(32), nullable=False, index=True
    )
    status: Mapped[ChargerStatus] = mapped_column(
        SAEnum(ChargerStatus, native_enum=False, length=24),
        nullable=False,
        default=ChargerStatus.AVAILABLE,
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )

    station: Mapped["ChargingStation"] = relationship(back_populates="chargers")


class OperatorStationAssignment(Base):
    """Explicit station scoping for STATION_OPERATOR users."""

    __tablename__ = "operator_station_assignments"
    __table_args__ = (
        UniqueConstraint(
            "operator_user_id",
            "station_id",
            name="uq_operator_station_assignment",
        ),
    )

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    operator_user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    station_id: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("charging_stations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )

