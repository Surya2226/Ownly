import uuid
from datetime import datetime, timedelta

from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.user import User


# ============================================================
# PASSWORD HASHING
# ============================================================

pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
)


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


# ============================================================
# OAUTH2 / JWT
# ============================================================

oauth2_scheme = OAuth2PasswordBearer(
    tokenUrl="/api/auth/login/oauth2",
    auto_error=True,
)


# ============================================================
# CREATE JWT TOKEN
# ============================================================

def create_access_token(data: dict) -> str:
    to_encode = data.copy()

    expire = datetime.utcnow() + timedelta(
        minutes=settings.jwt_expire_minutes
    )

    to_encode.update({
        "exp": expire,
    })

    return jwt.encode(
        to_encode,
        settings.jwt_secret,
        algorithm=settings.jwt_algorithm,
    )


# ============================================================
# DECODE JWT TOKEN
# ============================================================

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(
            token,
            settings.jwt_secret,
            algorithms=[settings.jwt_algorithm],
        )

    except JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
        )


# ============================================================
# GET CURRENT USER
# ============================================================

def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Not authenticated",
        )

    payload = decode_token(token)

    user_id = payload.get("sub")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Invalid token: user ID missing",
        )

    try:
        user_uuid = uuid.UUID(str(user_id))

    except (ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid token: invalid user ID",
        )

    user = (
        db.query(User)
        .filter(User.id == user_uuid)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found",
        )

    return user


# ============================================================
# OPTIONAL CURRENT USER
# ============================================================

def get_current_user_optional(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
):
    if not token:
        return None

    try:
        payload = decode_token(token)

        user_id = payload.get("sub")

        if not user_id:
            return None

        user_uuid = uuid.UUID(str(user_id))

        return (
            db.query(User)
            .filter(User.id == user_uuid)
            .first()
        )

    except (HTTPException, ValueError, TypeError):
        return None


# ============================================================
# ADMIN CHECK
# ============================================================

def require_admin(
    user: User = Depends(get_current_user),
) -> User:

    if (user.role or "").strip().lower() != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required",
        )

    return user