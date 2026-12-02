import re
from datetime import UTC, datetime
from decimal import Decimal
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.database.models.vehicle import VehicleVerificationStatus

_INDIAN_REG_RE = re.compile(
    r"^(?:\d{2}[\s-]?BH[\s-]?\d{4}[\s-]?[A-Z]{1,2}|[A-Z]{2}[\s-]?\d{1,2}[\s-]?[A-Z]{1,4}[\s-]?\d{1,4})$",
    re.IGNORECASE,
)

AllowedConnector = Literal[
    "CCS2",
    "Type 2",
    "CHAdeMO",
    "GB/T",
    "Bharat AC001",
    "Bharat DC001",
    "Other",
]

AllowedVehicleType = Literal[
    "Electric Car",
    "Electric SUV",
    "Electric Two-Wheeler",
    "Electric Three-Wheeler",
    "Other",
]

AllowedOwnershipType = Literal[
    "Self-owned",
    "Family-owned",
    "Company-owned",
    "Leased",
]


def _normalize_reg_number(value: str) -> str:
    cleaned = re.sub(r"\s+", " ", value.strip().upper())
    if not _INDIAN_REG_RE.match(cleaned):
        raise ValueError(
            "Enter a valid registration format (e.g., MH 12 AB 1234 or 24 BH 1234 AA)."
        )
    return cleaned


class VehicleCreateRequest(BaseModel):
    manufacturer: str = Field(min_length=1, max_length=80)
    model: str = Field(min_length=2, max_length=100)
    registration_number: str = Field(min_length=4, max_length=32)
    vehicle_type: AllowedVehicleType
    year_of_manufacture: int = Field(ge=2010, le=datetime.now(UTC).year + 1)
    battery_capacity_kwh: Decimal = Field(ge=Decimal("1"), le=Decimal("300"))
    connector_type: AllowedConnector
    max_charging_power_kw: Decimal = Field(ge=Decimal("1"), le=Decimal("500"))
    battery_health_percent: int | None = Field(default=None, ge=1, le=100)
    additional_details: str | None = Field(default=None, max_length=300)
    owner_name: str = Field(min_length=2, max_length=100)
    ownership_type: AllowedOwnershipType
    documents_count: int = Field(default=0, ge=0, le=10)
    submit_immediately: bool = False

    @field_validator("registration_number")
    @classmethod
    def validate_registration_number(cls, value: str) -> str:
        return _normalize_reg_number(value)

    @field_validator("manufacturer", "model", "owner_name")
    @classmethod
    def strip_required_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be empty or whitespace only.")
        return cleaned


class VehicleUpdateRequest(BaseModel):
    manufacturer: str | None = Field(default=None, min_length=1, max_length=80)
    model: str | None = Field(default=None, min_length=2, max_length=100)
    registration_number: str | None = Field(default=None, min_length=4, max_length=32)
    vehicle_type: AllowedVehicleType | None = None
    year_of_manufacture: int | None = Field(
        default=None, ge=2010, le=datetime.now(UTC).year + 1
    )
    battery_capacity_kwh: Decimal | None = Field(
        default=None, ge=Decimal("1"), le=Decimal("300")
    )
    connector_type: AllowedConnector | None = None
    max_charging_power_kw: Decimal | None = Field(
        default=None, ge=Decimal("1"), le=Decimal("500")
    )
    battery_health_percent: int | None = Field(default=None, ge=1, le=100)
    additional_details: str | None = Field(default=None, max_length=300)
    owner_name: str | None = Field(default=None, min_length=2, max_length=100)
    ownership_type: AllowedOwnershipType | None = None

    @field_validator("registration_number")
    @classmethod
    def validate_registration_number(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return _normalize_reg_number(value)


class VehicleReviewRequest(BaseModel):
    decision: Literal[
        VehicleVerificationStatus.UNDER_REVIEW,
        VehicleVerificationStatus.VERIFIED,
        VehicleVerificationStatus.REJECTED,
    ]
    review_note: str | None = Field(default=None, max_length=300)


class VehicleResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    owner_user_id: str
    manufacturer: str
    model: str
    registration_number: str
    vehicle_type: str
    year_of_manufacture: int
    battery_capacity_kwh: Decimal
    connector_type: str
    max_charging_power_kw: Decimal
    battery_health_percent: int | None
    additional_details: str | None
    owner_name: str
    ownership_type: str
    documents_count: int
    verification_status: VehicleVerificationStatus
    review_note: str | None
    submitted_at: datetime | None
    created_at: datetime
    updated_at: datetime

