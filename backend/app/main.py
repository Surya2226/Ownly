from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import engine, Base
from app.routers import (
    auth,
    products,
    orders,
    payments,
    wallet,
    reviews,
    wishlist,
    admin,
    users,
)
# Import all models so SQLAlchemy registers them before create_all
from app.models import product, order, extras
from app.models.user import User # noqa: F401

app = FastAPI(title="Onwly API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_origin, "http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(orders.router)
app.include_router(payments.router)
app.include_router(wallet.router)
app.include_router(reviews.router)
app.include_router(wishlist.router)
app.include_router(admin.router)
app.include_router(users.router)

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)


@app.get("/")
def root():
    return {"status": "ok", "service": "Onwly API"}


@app.get("/health")
def health():
    return {"status": "healthy"}
