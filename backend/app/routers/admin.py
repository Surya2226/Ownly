from datetime import datetime, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.core.database import get_db
from app.core.security import require_admin
from app.models.order import Order
from app.models.user import User
from app.models.product import Product

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats")
def get_stats(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    today = datetime.utcnow().date()
    today_start = datetime.combine(today, datetime.min.time())

    today_revenue = db.query(func.sum(Order.total)).filter(Order.created_at >= today_start, Order.status != "cancelled").scalar() or 0
    today_orders = db.query(func.count(Order.id)).filter(Order.created_at >= today_start).scalar() or 0
    total_customers = db.query(func.count(User.id)).filter(User.role == "customer").scalar() or 0
    total_products = db.query(func.count(Product.id)).scalar() or 0
    out_of_stock = db.query(func.count(Product.id)).filter(Product.in_stock == False).scalar() or 0

    return {
        "today_revenue": float(today_revenue),
        "today_orders": today_orders,
        "total_customers": total_customers,
        "total_products": total_products,
        "out_of_stock": out_of_stock,
    }


@router.get("/sales-by-period")
def sales_by_period(period: str = "monthly", admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    """period: daily | monthly | yearly"""
    if period == "daily":
        trunc = func.date_trunc("day", Order.created_at)
        since = datetime.utcnow() - timedelta(days=7)
    elif period == "yearly":
        trunc = func.date_trunc("year", Order.created_at)
        since = datetime.utcnow() - timedelta(days=365 * 4)
    else:
        trunc = func.date_trunc("month", Order.created_at)
        since = datetime.utcnow() - timedelta(days=210)

    rows = (
        db.query(trunc.label("period"), func.sum(Order.total).label("sales"), func.count(Order.id).label("orders"))
        .filter(Order.created_at >= since, Order.status != "cancelled")
        .group_by("period")
        .order_by("period")
        .all()
    )
    return [{"period": r.period.isoformat(), "sales": float(r.sales or 0), "orders": r.orders} for r in rows]


@router.get("/category-breakdown")
def category_breakdown(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = (
        db.query(Product.category, func.count(Product.id).label("count"))
        .group_by(Product.category)
        .all()
    )
    return [{"category": r.category, "count": r.count} for r in rows]
