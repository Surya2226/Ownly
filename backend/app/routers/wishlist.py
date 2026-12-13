from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.extras import Wishlist
from app.models.user import User
from app.schemas import WishlistAdd, WishlistOut

router = APIRouter(prefix="/api/wishlist", tags=["wishlist"])


@router.get("", response_model=List[WishlistOut])
def get_wishlist(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Wishlist).filter(Wishlist.user_id == user.id).all()


@router.post("", response_model=WishlistOut)
def add_to_wishlist(payload: WishlistAdd, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = Wishlist(user_id=user.id, product_id=payload.product_id)
    db.add(item)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=400, detail="Already in wishlist")
    db.refresh(item)
    return item


@router.delete("/{product_id}")
def remove_from_wishlist(product_id: str, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    item = db.query(Wishlist).filter(Wishlist.user_id == user.id, Wishlist.product_id == product_id).first()
    if item:
        db.delete(item)
        db.commit()
    return {"removed": True}
