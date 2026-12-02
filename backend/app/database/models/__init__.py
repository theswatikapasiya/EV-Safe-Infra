"""
Centralized SQLAlchemy model import registry for Alembic autogenerate.
"""

from app.database.base import Base
from app.database.models.audit import AuditCategory, AuditLog, AuditResult
from app.database.models.billing import Transaction, TransactionStatus
from app.database.models.queue import ChargingQueueEntry, QueueStatus
from app.database.models.session import ChargingSession, SessionStatus
from app.database.models.station import (
    Charger,
    ChargerStatus,
    ChargerType,
    ChargingStation,
    OperatorStationAssignment,
)
from app.database.models.user import AccountStatus, User, UserRole
from app.database.models.vehicle import Vehicle, VehicleVerificationStatus

__all__ = [
    "Base",
    "User",
    "UserRole",
    "AccountStatus",
    "Vehicle",
    "VehicleVerificationStatus",
    "ChargingStation",
    "Charger",
    "ChargerType",
    "ChargerStatus",
    "OperatorStationAssignment",
    "ChargingSession",
    "SessionStatus",
    "ChargingQueueEntry",
    "QueueStatus",
    "Transaction",
    "TransactionStatus",
    "AuditLog",
    "AuditCategory",
    "AuditResult",
]
