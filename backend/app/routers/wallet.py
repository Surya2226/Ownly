from typing import List, Optional
from decimal import Decimal
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.models.extras import WalletTransaction
from app.schemas import WalletTopupRequest, WalletTransactionOut, PaymentVerifyRequest
from app.payments import get_payment_provider

router = APIRouter(prefix="/api/wallet", tags=["wallet"])


@router.get("/balance")
def get_balance(user: User = Depends(get_current_user)):
    return {"balance": float(user.wallet_balance)}


@router.get("/transactions", response_model=List[WalletTransactionOut])
def get_transactions(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return (
        db.query(WalletTransaction)
        .filter(WalletTransaction.user_id == user.id)
        .order_by(WalletTransaction.created_at.desc())
        .all()
    )


@router.post("/topup/create-order")
def create_topup_order(payload: WalletTopupRequest, user: User = Depends(get_current_user)):
    """Step 1: create a payment order for adding money to the wallet, via whichever
    payment provider is configured in .env (Razorpay or Stripe)."""
    if payload.amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than zero.")
    if payload.amount > 50000:
        raise HTTPException(status_code=400, detail="Maximum top-up amount is ₹50,000.")

    provider = get_payment_provider()
    result = provider.create_order(payload.amount, notes={"purpose": "wallet_topup", "user_id": str(user.id)})
    return {**result.to_dict(), "provider": provider.name}


@router.post("/topup/confirm")
def confirm_topup(
    payload: PaymentVerifyRequest,
    amount: float,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Step 2: after the payment succeeds on the frontend, verify it server-side
    against the active provider, then credit the wallet. Never trust the
    frontend's "it succeeded" claim without this check."""
    provider = get_payment_provider()
    result = provider.verify_payment(payload.normalized())
    if not result.verified:
        raise HTTPException(status_code=400, detail=f"Payment verification failed: {result.reason}")

    user.wallet_balance = Decimal(str(user.wallet_balance)) + Decimal(str(amount))
    txn = WalletTransaction(
        user_id=user.id,
        amount=amount,
        type="topup",
        description=f"Wallet top-up via {provider.name}",
        razorpay_payment_id=result.payment_id,
    )
    db.add(txn)
    db.commit()
    db.refresh(user)
    return {"balance": float(user.wallet_balance), "transaction_id": str(txn.id)}


@router.post("/spend")
def spend_from_wallet(amount: float, order_id: Optional[str] = None, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Used at checkout when payment_method = 'wallet'."""
    order_uuid = None
    if order_id:
        try:
            order_uuid = UUID(order_id)
        except ValueError:
            raise HTTPException(status_code=400, detail="order_id must be a valid order ID.")

    # Idempotency guard: if this order was already paid from the wallet
    # (e.g. the frontend retried after a network blip), don't debit twice.
    if order_uuid:
        existing = (
            db.query(WalletTransaction)
            .filter(
                WalletTransaction.user_id == user.id,
                WalletTransaction.order_id == order_uuid,
                WalletTransaction.type == "order_payment",
            )
            .first()
        )
        if existing:
            return {"balance": float(user.wallet_balance), "already_processed": True}

    current_balance = Decimal(str(user.wallet_balance))
    spend_amount = Decimal(str(amount))

    if spend_amount > current_balance:
        raise HTTPException(status_code=400, detail=f"Insufficient wallet balance. You have ₹{current_balance}, need ₹{spend_amount}.")

    user.wallet_balance = current_balance - spend_amount
    txn = WalletTransaction(
        user_id=user.id,
        amount=-float(spend_amount),
        type="order_payment",
        description="Paid for order using wallet",
        order_id=order_uuid,
    )
    db.add(txn)
    db.commit()
    db.refresh(user)
    return {"balance": float(user.wallet_balance)}
