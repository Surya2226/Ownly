from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
)
from app.models.user import User
from app.schemas import (
    SignupRequest,
    LoginRequest,
    TokenResponse,
    UserOut,
    ProfileUpdate,
)

router = APIRouter(prefix="/api/auth", tags=["auth"])


# ─────────────────────────────────────────────
# SIGN UP
# ─────────────────────────────────────────────

@router.post("/signup", response_model=TokenResponse)
def signup(
    payload: SignupRequest,
    db: Session = Depends(get_db)
):
    existing = db.query(User).filter(
        User.email == payload.email
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="An account with this email already exists."
        )

    user = User(
        email=payload.email,
        password_hash=hash_password(payload.password),
        name=payload.name,
        phone=payload.phone,
        referral_code=payload.referral_code,
        role="customer",
        wallet_balance=0,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({
        "sub": str(user.id)
    })

    return TokenResponse(
        access_token=token
    )


# ─────────────────────────────────────────────
# NORMAL LOGIN
# Used by your React frontend
# ─────────────────────────────────────────────

@router.post("/login", response_model=TokenResponse)
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == payload.email
    ).first()

    if not user or not verify_password(
        payload.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    token = create_access_token({
        "sub": str(user.id)
    })

    return TokenResponse(
        access_token=token
    )


# ─────────────────────────────────────────────
# OAUTH2 LOGIN
# Used by Swagger Authorize button
# ─────────────────────────────────────────────

@router.post("/login/oauth2", response_model=TokenResponse)
def login_oauth2(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    user = db.query(User).filter(
        User.email == form_data.username
    ).first()

    if not user or not verify_password(
        form_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password."
        )

    token = create_access_token({
        "sub": str(user.id)
    })

    return TokenResponse(
        access_token=token
    )


# ─────────────────────────────────────────────
# GET CURRENT USER
# ─────────────────────────────────────────────

@router.get("/me", response_model=UserOut)
def get_me(
    user: User = Depends(get_current_user)
):
    return user


# ─────────────────────────────────────────────
# UPDATE PROFILE
# ─────────────────────────────────────────────

@router.put("/me", response_model=UserOut)
def update_me(
    payload: ProfileUpdate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if payload.name is not None:
        user.name = payload.name

    if payload.phone is not None:
        user.phone = payload.phone

    if payload.avatar_url is not None:
        user.avatar_url = payload.avatar_url

    db.commit()
    db.refresh(user)

    return user