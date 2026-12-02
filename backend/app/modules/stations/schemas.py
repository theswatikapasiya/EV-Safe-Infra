from datetime import datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict

from app.database.models.station import ChargerStatus, ChargerType


class ChargerResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    station_id: str
    charger_name: str
    charger_type: ChargerType
    power_kw: Decimal
    connector_type: str
    status: ChargerStatus


class StationCompatibilityResponse(BaseModel):
    status: Literal["compatible", "partial", "incompatible"]
    label: str
    matching_chargers_count: int
    available_matching_chargers_count: int
    vehicle_verified: bool
    note: str


class StationResponse(BaseModel):
    id: str
    name: str
    operator: str
    address: str
    city: str
    locality: str
    latitude: float
    longitude: float
    description: str
    operational_status: ChargerStatus
    operating_hours_mode: str
    operating_hours_label: str
    ac_price_per_kwh: Decimal | None
    dc_price_per_kwh: Decimal | None
    starting_price_per_kwh: Decimal
    amenities: list[str]
    rating: float | None
    is_demo: bool
    charger_count: int
    available_charger_count: int
    max_power_kw: Decimal
    connector_types: list[str]
    chargers: list[ChargerResponse]
    compatibility: StationCompatibilityResponse | None = None
    created_at: datetime
    updated_at: datetime


class ChargerStatusUpdateRequest(BaseModel):
    status: ChargerStatus

