from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict

from app.database.models.billing import TransactionStatus


class TransactionResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    receipt_number: str
    user_id: str
    session_id: str
    station_id: str
    station_name: str
    energy_consumed_kwh: Decimal
    rate_per_kwh: Decimal
    energy_charge_inr: Decimal
    session_fee_inr: Decimal
    total_amount_inr: Decimal
    status: TransactionStatus
    is_simulated: bool
    note: str
    created_at: datetime


class ReceiptResponse(TransactionResponse):
    vehicle_label: str
    charger_name: str
    session_started_at: datetime | None
    session_ended_at: datetime | None


class BillingSummaryResponse(BaseModel):
    total_energy_kwh: Decimal
    total_spend_inr: Decimal
    transaction_count: int
    completed_count: int
    average_cost_per_session_inr: Decimal | None
    is_simulated: bool = True

