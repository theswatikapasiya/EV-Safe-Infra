import uuid
from datetime import datetime
from decimal import Decimal
from enum import StrEnum

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum as SAEnum,
    ForeignKey,
    Numeric,
    String,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base
from app.database.models.user import utcnow


class TransactionStatus(StrEnum):
    PENDING = "PENDING"
    COMPLETED = "COMPLETED"
    FAILED = "FAILED"
    REFUNDED = "REFUNDED"


class Transaction(Base):
    """Server-computed simulated billing transaction linked 1:1 to a session."""

    __tablename__ = "transactions"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    receipt_number: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        unique=True,
        index=True,
    )
    user_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    session_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("charging_sessions.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    station_id: Mapped[str] = mapped_column(
        String(32),
        ForeignKey("charging_stations.id", ondelete="CASCADE"),
        nullable=False,
    )
    energy_consumed_kwh: Mapped[Decimal] = mapped_column(
        Numeric(10, 4), nullable=False
    )
    rate_per_kwh: Mapped[Decimal] = mapped_column(Numeric(8, 2), nullable=False)
    energy_charge_inr: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False
    )
    session_fee_inr: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False, default=Decimal("0.00")
    )
    total_amount_inr: Mapped[Decimal] = mapped_column(
        Numeric(10, 2), nullable=False
    )
    status: Mapped[TransactionStatus] = mapped_column(
        SAEnum(TransactionStatus, native_enum=False, length=24),
        nullable=False,
        default=TransactionStatus.COMPLETED,
        index=True,
    )
    is_simulated: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True
    )
    note: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        default="SIMULATED transaction — no real payment gateway charge.",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, default=utcnow
    )

    session = relationship("ChargingSession", lazy="joined")
    station = relationship("ChargingStation", lazy="joined")

