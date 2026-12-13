from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_admin
from app.models.order import Order
from app.models.user import User
from app.schemas import OrderCreate, OrderOut, OrderStatusUpdate

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.post("", response_model=OrderOut)
def create_order(payload: OrderCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    order = Order(user_id=user.id, status="confirmed", **payload.model_dump())
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.get("/mine", response_model=List[OrderOut])
def my_orders(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Order).filter(Order.user_id == user.id).order_by(Order.created_at.desc()).all()


@router.get("/track/{order_id}", response_model=OrderOut)
def track_order(order_id: str, db: Session = Depends(get_db)):
    order = (
        db.query(Order)
        .filter((Order.id == order_id) if _is_uuid(order_id) else (Order.razorpay_payment_id == order_id))
        .first()
    )
    if not order:
        raise HTTPException(status_code=404, detail="Order not found. Check the ID and try again.")
    return order


@router.get("", response_model=List[OrderOut])
def all_orders(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(Order).order_by(Order.created_at.desc()).all()


@router.patch("/{order_id}/status", response_model=OrderOut)
def update_status(order_id: UUID, payload: OrderStatusUpdate, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order.status = payload.status
    if payload.tracking_id:
        order.tracking_id = payload.tracking_id
    db.commit()
    db.refresh(order)
    return order


def _is_uuid(value: str) -> bool:
    try:
        UUID(value)
        return True
    except ValueError:
        return False
