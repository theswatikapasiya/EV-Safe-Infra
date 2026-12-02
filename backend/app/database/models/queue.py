import uuid
from datetime import datetime
from enum import StrEnum

from sqlalchemy import DateTime, Enum as SAEnum, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.database.models.station import ChargerType
from app.database.models.user import utcnow


class QueueStatus(StrEnum):
    WAITING = "WAITING"
    CALLED = "CALLED"
    CANCELLED = "CANCELLED"
    SERVED = "SERVED"
    EXPIRED = "EXPIRED"


class ChargingQueueEntry(Base):
    """Queue entry for a charging station when compatible chargers are busy."""

    __tablename__ = "charging_queue_entries"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    vehicle_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("vehicles.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    station_id: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("charging_stations.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    preferred_charger_type: Mapped[ChargerType | None] = mapped_column(
        SAEnum(ChargerType, native_enum=False, length=8),
        nullable=True,
    )
    status: Mapped[QueueStatus] = mapped_column(
        SAEnum(QueueStatus, native_enum=False, length=24),
        nullable=False,
        default=QueueStatus.WAITING,
        index=True,
    )
    position: Mapped[int] = mapped_column(Integer, nullable=False, default=1)
    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )
    called_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    expires_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow, onupdate=utcnow
    )

    vehicle = relationship("Vehicle", lazy="joined")
    station = relationship("ChargingStation", lazy="joined")

