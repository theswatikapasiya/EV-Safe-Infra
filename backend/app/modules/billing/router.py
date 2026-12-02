from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.rbac import Permission
from app.database.models.user import User
from app.database.session import get_db
from app.modules.auth.dependencies import require_permission
from app.modules.billing.schemas import (
    BillingSummaryResponse,
    ReceiptResponse,
    TransactionResponse,
)
from app.modules.billing.service import (
    get_receipt_by_transaction_id,
    get_session_billing,
    get_user_billing_summary,
    list_user_receipts,
    list_user_transactions,
)

billing_router = APIRouter(prefix="/billing", tags=["Billing & Transactions"])


@billing_router.get(
    "/summary",
    response_model=BillingSummaryResponse,
    summary="Get server-calculated simulated billing summary",
)
def read_billing_summary(
    current_user: User = Depends(require_permission(Permission.BILLING_READ_OWN)),
    db: Session = Depends(get_db),
) -> BillingSummaryResponse:
    return get_user_billing_summary(db=db, user=current_user)


@billing_router.get(
    "/transactions",
    response_model=list[TransactionResponse],
    summary="List user's simulated transactions",
)
def read_transactions(
    current_user: User = Depends(require_permission(Permission.BILLING_READ_OWN)),
    db: Session = Depends(get_db),
) -> list[TransactionResponse]:
    return list_user_transactions(db=db, user=current_user)


@billing_router.get(
    "/receipts",
    response_model=list[ReceiptResponse],
    summary="List user's charging receipts",
)
def read_receipts(
    current_user: User = Depends(require_permission(Permission.BILLING_READ_OWN)),
    db: Session = Depends(get_db),
) -> list[ReceiptResponse]:
    return list_user_receipts(db=db, user=current_user)


@billing_router.get(
    "/receipts/{transaction_id}",
    response_model=ReceiptResponse,
    summary="Retrieve a specific charging receipt",
)
def read_receipt_detail(
    transaction_id: str,
    current_user: User = Depends(require_permission(Permission.BILLING_READ_OWN)),
    db: Session = Depends(get_db),
) -> ReceiptResponse:
    return get_receipt_by_transaction_id(
        db=db, transaction_id=transaction_id, user=current_user
    )


@billing_router.get(
    "/sessions/{session_id}",
    response_model=ReceiptResponse,
    summary="Get billing receipt for a completed charging session",
)
def read_session_billing(
    session_id: str,
    current_user: User = Depends(require_permission(Permission.BILLING_READ_OWN)),
    db: Session = Depends(get_db),
) -> ReceiptResponse:
    return get_session_billing(db=db, session_id=session_id, user=current_user)

