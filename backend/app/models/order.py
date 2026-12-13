import uuid
from sqlalchemy import Column, String, Numeric, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.core.database import Base


class Order(Base):
    __tablename__ = "orders"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    items_summary = Column(String)
    total = Column(Numeric(10, 2))
    status = Column(String, default="pending")  # pending|confirmed|processing|shipped|delivered|cancelled
    payment_method = Column(String, default="razorpay")  # razorpay|upi|cod|card|wallet
    razorpay_order_id = Column(String)
    razorpay_payment_id = Column(String)
    delivery_name = Column(String)
    delivery_phone = Column(String)
    delivery_address = Column(String)
    tracking_id = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
