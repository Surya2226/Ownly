from datetime import datetime
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel, EmailStr


# ── Auth ──────────────────────────────────────────────────────
class SignupRequest(BaseModel):
    email: EmailStr
    password: str
    name: str
    phone: str
    referral_code: Optional[str] = None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: UUID
    email: str
    name: Optional[str]
    phone: Optional[str]
    avatar_url: Optional[str]
    role: str
    wallet_balance: float

    class Config:
        from_attributes = True


class ProfileUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    avatar_url: Optional[str] = None


# ── Products ──────────────────────────────────────────────────
class ProductOut(BaseModel):
    id: UUID
    name: str
    category: str
    price: float
    style: Optional[str]
    colors: Optional[list]
    tag: Optional[str]
    in_stock: bool

    class Config:
        from_attributes = True


class ProductCreate(BaseModel):
    name: str
    category: str
    price: float
    style: Optional[str] = None
    colors: Optional[list] = None
    tag: Optional[str] = None
    in_stock: bool = True


class StockUpdate(BaseModel):
    in_stock: bool


# ── Orders ────────────────────────────────────────────────────
class OrderCreate(BaseModel):
    items_summary: str
    total: float
    payment_method: str = "razorpay"
    delivery_name: str
    delivery_phone: str
    delivery_address: str
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None


class OrderOut(BaseModel):
    id: UUID
    user_id: Optional[UUID]
    items_summary: Optional[str]
    total: Optional[float]
    status: str
    payment_method: str
    razorpay_payment_id: Optional[str]
    delivery_name: Optional[str]
    delivery_phone: Optional[str]
    delivery_address: Optional[str]
    tracking_id: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class OrderStatusUpdate(BaseModel):
    status: str
    tracking_id: Optional[str] = None


# ── Payments (provider-agnostic) ─────────────────────────────────
class PaymentOrderRequest(BaseModel):
    amount: float  # in rupees


class PaymentVerifyRequest(BaseModel):
    """
    Generic verification payload. Different providers populate different
    subsets of these fields — the active provider's verify_payment() only
    reads the fields it understands and ignores the rest.

    Razorpay uses: order_id, payment_id, signature
    Stripe uses:   payment_intent_id
    """
    order_id: Optional[str] = None
    payment_id: Optional[str] = None
    signature: Optional[str] = None
    payment_intent_id: Optional[str] = None

    # Back-compat aliases so existing Razorpay-flow frontend code keeps working
    razorpay_order_id: Optional[str] = None
    razorpay_payment_id: Optional[str] = None
    razorpay_signature: Optional[str] = None

    def normalized(self) -> dict:
        return {
            "razorpay_order_id": self.order_id or self.razorpay_order_id,
            "razorpay_payment_id": self.payment_id or self.razorpay_payment_id,
            "razorpay_signature": self.signature or self.razorpay_signature,
            "payment_intent_id": self.payment_intent_id,
        }


# Kept as an alias so any existing imports of the old name don't break
RazorpayOrderRequest = PaymentOrderRequest
RazorpayVerifyRequest = PaymentVerifyRequest


# ── Reviews ───────────────────────────────────────────────────
class ReviewCreate(BaseModel):
    product_id: str
    rating: int
    review_text: str


class ReviewOut(BaseModel):
    id: UUID
    user_id: Optional[UUID]
    product_id: Optional[str]
    rating: Optional[int]
    review_text: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# ── Wishlist ──────────────────────────────────────────────────
class WishlistAdd(BaseModel):
    product_id: str


class WishlistOut(BaseModel):
    id: UUID
    product_id: str

    class Config:
        from_attributes = True


# ── Wallet ────────────────────────────────────────────────────
class WalletTopupRequest(BaseModel):
    amount: float


class WalletTransactionOut(BaseModel):
    id: UUID
    amount: float
    type: str
    description: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True
