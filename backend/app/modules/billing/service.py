import uuid
from decimal import Decimal, ROUND_HALF_UP

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.exceptions import ForbiddenException, NotFoundException
from app.database.models.billing import Transaction, TransactionStatus
from app.database.models.session import ChargingSession, SessionStatus
from app.database.models.user import User, UserRole
from app.modules.billing.schemas import (
    BillingSummaryResponse,
    ReceiptResponse,
    TransactionResponse,
)

MONEY_QUANT = Decimal("0.01")
ENERGY_QUANT = Decimal("0.0001")
FIXED_SESSION_FEE_INR = Decimal("0.00")


def calculate_energy_charge(
    energy_kwh: Decimal,
    rate_per_kwh: Decimal,
) -> Decimal:
    """Compute server-authoritative energy charge using Decimal arithmetic."""
    return (energy_kwh * rate_per_kwh).quantize(MONEY_QUANT, rounding=ROUND_HALF_UP)


def _generate_receipt_number(session: ChargingSession) -> str:
    suffix = uuid.uuid4().hex[:8].upper()
    year = session.created_at.year
    return f"RCP-{year}-{suffix}"


def create_simulated_transaction_for_session(
    db: Session,
    session: ChargingSession,
) -> Transaction:
    """
    Idempotently create a SIMULATED billing transaction for a completed session.
    """
    existing = db.scalar(
        select(Transaction).where(Transaction.session_id == session.id)
    )
    if existing is not None:
        return existing

    energy = Decimal(session.energy_consumed_kwh).quantize(
        ENERGY_QUANT, rounding=ROUND_HALF_UP
    )
    rate = Decimal(session.rate_per_kwh).quantize(
        MONEY_QUANT, rounding=ROUND_HALF_UP
    )
    energy_charge = calculate_energy_charge(energy, rate)
    total_amount = (energy_charge + FIXED_SESSION_FEE_INR).quantize(
        MONEY_QUANT, rounding=ROUND_HALF_UP
    )

    session.estimated_cost = total_amount
    session.final_cost = total_amount

    tx = Transaction(
        receipt_number=_generate_receipt_number(session),
        user_id=session.user_id,
        session_id=session.id,
        station_id=session.station_id,
        energy_consumed_kwh=energy,
        rate_per_kwh=rate,
        energy_charge_inr=energy_charge,
        session_fee_inr=FIXED_SESSION_FEE_INR,
        total_amount_inr=total_amount,
        status=TransactionStatus.COMPLETED,
        is_simulated=True,
        note="SIMULATED transaction — no real payment gateway charge.",
    )
    db.add(tx)
    db.flush()
    return tx


def _to_transaction_response(tx: Transaction) -> TransactionResponse:
    return TransactionResponse(
        id=tx.id,
        receipt_number=tx.receipt_number,
        user_id=tx.user_id,
        session_id=tx.session_id,
        station_id=tx.station_id,
        station_name=tx.station.name if tx.station else tx.station_id,
        energy_consumed_kwh=tx.energy_consumed_kwh,
        rate_per_kwh=tx.rate_per_kwh,
        energy_charge_inr=tx.energy_charge_inr,
        session_fee_inr=tx.session_fee_inr,
        total_amount_inr=tx.total_amount_inr,
        status=tx.status,
        is_simulated=tx.is_simulated,
        note=tx.note,
        created_at=tx.created_at,
    )


def _to_receipt_response(tx: Transaction) -> ReceiptResponse:
    vehicle_label = (
        f"{tx.session.vehicle.manufacturer} {tx.session.vehicle.model} ({tx.session.vehicle.registration_number})"
        if tx.session and tx.session.vehicle
        else "Unknown Vehicle"
    )
    charger_name = (
        tx.session.charger.charger_name
        if tx.session and tx.session.charger
        else "Unknown Charger"
    )
    return ReceiptResponse(
        **_to_transaction_response(tx).model_dump(),
        vehicle_label=vehicle_label,
        charger_name=charger_name,
        session_started_at=tx.session.start_time if tx.session else None,
        session_ended_at=tx.session.end_time if tx.session else None,
    )


def _assert_tx_ownership(tx: Transaction, user: User) -> None:
    if user.role == UserRole.ADMIN:
        return
    if tx.user_id != user.id:
        raise ForbiddenException("You do not have access to this billing record.")


def list_user_transactions(db: Session, user: User) -> list[TransactionResponse]:
    stmt = (
        select(Transaction)
        .where(Transaction.user_id == user.id)
        .order_by(Transaction.created_at.desc())
    )
    rows = db.scalars(stmt).all()
    return [_to_transaction_response(tx) for tx in rows]


def list_user_receipts(db: Session, user: User) -> list[ReceiptResponse]:
    stmt = (
        select(Transaction)
        .where(Transaction.user_id == user.id)
        .order_by(Transaction.created_at.desc())
    )
    rows = db.scalars(stmt).all()
    return [_to_receipt_response(tx) for tx in rows]


def get_receipt_by_transaction_id(
    db: Session, transaction_id: str, user: User
) -> ReceiptResponse:
    tx = db.get(Transaction, transaction_id)
    if tx is None:
        raise NotFoundException("Receipt was not found.")
    _assert_tx_ownership(tx, user)
    return _to_receipt_response(tx)


def get_session_billing(
    db: Session, session_id: str, user: User
) -> ReceiptResponse:
    session = db.get(ChargingSession, session_id)
    if session is None:
        raise NotFoundException("Charging session was not found.")
    if user.role != UserRole.ADMIN and session.user_id != user.id:
        raise ForbiddenException("You do not have access to this session billing.")
    if session.status != SessionStatus.COMPLETED:
        raise NotFoundException(
            "Billing receipt is generated after the charging session completes."
        )
    tx = db.scalar(select(Transaction).where(Transaction.session_id == session_id))
    if tx is None:
        raise NotFoundException("Billing transaction was not found for this session.")
    return _to_receipt_response(tx)


def get_user_billing_summary(db: Session, user: User) -> BillingSummaryResponse:
    transactions = list(
        db.scalars(select(Transaction).where(Transaction.user_id == user.id)).all()
    )
    completed = [t for t in transactions if t.status == TransactionStatus.COMPLETED]
    total_energy = sum(
        (Decimal(t.energy_consumed_kwh) for t in completed),
        Decimal("0.0000"),
    ).quantize(ENERGY_QUANT, rounding=ROUND_HALF_UP)
    total_spend = sum(
        (Decimal(t.total_amount_inr) for t in completed),
        Decimal("0.00"),
    ).quantize(MONEY_QUANT, rounding=ROUND_HALF_UP)
    avg_cost = (
        (total_spend / Decimal(len(completed))).quantize(
            MONEY_QUANT, rounding=ROUND_HALF_UP
        )
        if completed
        else None
    )

    return BillingSummaryResponse(
        total_energy_kwh=total_energy,
        total_spend_inr=total_spend,
        transaction_count=len(transactions),
        completed_count=len(completed),
        average_cost_per_session_inr=avg_cost,
        is_simulated=True,
    )

