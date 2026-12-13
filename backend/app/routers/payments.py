from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.user import User
from app.schemas import PaymentOrderRequest, PaymentVerifyRequest
from app.payments import get_payment_provider

router = APIRouter(prefix="/api/payments", tags=["payments"])


@router.post("/create-order")
def create_order(payload: PaymentOrderRequest, user: User = Depends(get_current_user)):
    """
    Creates a payment order with whichever provider is active
    (set via PAYMENT_PROVIDER in .env). The frontend doesn't need to know
    which gateway is behind this — the response shape is always the same.
    """
    provider = get_payment_provider()
    result = provider.create_order(payload.amount, notes={"user_id": str(user.id)})
    return {**result.to_dict(), "provider": provider.name}


@router.post("/verify")
def verify_payment(payload: PaymentVerifyRequest):
    """Verifies a completed payment server-side — never trust the frontend alone."""
    provider = get_payment_provider()
    result = provider.verify_payment(payload.normalized())
    if not result.verified:
        raise HTTPException(status_code=400, detail=f"Payment verification failed: {result.reason}")
    return {"verified": True, "payment_id": result.payment_id, "provider": provider.name}


@router.get("/key")
def get_publishable_key():
    """Frontend calls this to know which provider is active and get its public key."""
    provider = get_payment_provider()
    return {"key": provider.get_client_key(), "provider": provider.name, "configured": provider.is_configured()}
