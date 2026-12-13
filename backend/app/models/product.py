import uuid

from sqlalchemy import (
    Column,
    String,
    Numeric,
    Boolean,
    DateTime,
    JSON,
    Text,
)

from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.core.database import Base


class Product(Base):
    __tablename__ = "products"

    # =====================================================
    # PRIMARY KEY
    # =====================================================

    id = Column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4,
    )

    # =====================================================
    # PRODUCT NAME
    # =====================================================

    name = Column(
        String,
        nullable=False,
    )

    # =====================================================
    # CATEGORY
    #
    # mens
    # womens
    # mens_accessories
    # womens_accessories
    # couples
    # =====================================================

    category = Column(
        String,
        nullable=False,
        index=True,
    )

    # =====================================================
    # PRICE
    # =====================================================

    price = Column(
        Numeric(10, 2),
        nullable=False,
    )

    # =====================================================
    # STYLE
    # =====================================================

    style = Column(
        String,
        nullable=True,
    )

    # =====================================================
    # DESCRIPTION
    # =====================================================

    description = Column(
        Text,
        nullable=True,
    )

    # =====================================================
    # PRODUCT IMAGE
    # =====================================================

    image_url = Column(
        String(500),
        nullable=True,
    )

    # =====================================================
    # AVAILABLE SIZES
    #
    # Example:
    # ["S", "M", "L", "XL"]
    # =====================================================

    sizes = Column(
        JSON,
        nullable=False,
        default=list,
    )

    # =====================================================
    # PRODUCT COLORS
    #
    # Example:
    # [
    #     {"name": "Black", "hex": "#000000"},
    #     {"name": "White", "hex": "#FFFFFF"}
    # ]
    # =====================================================

    colors = Column(
        JSON,
        nullable=True,
    )

    # =====================================================
    # PRODUCT TAG
    # =====================================================

    tag = Column(
        String,
        nullable=True,
    )

    # =====================================================
    # STOCK STATUS
    # =====================================================

    in_stock = Column(
        Boolean,
        nullable=False,
        default=True,
    )

    # =====================================================
    # CREATED DATE
    # =====================================================

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now(),
    )