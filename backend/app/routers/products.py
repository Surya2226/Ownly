from typing import Optional, List
from uuid import UUID, uuid4
import os
import json

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    File,
    Form,
    UploadFile,
)

from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import require_admin

from app.models.product import Product
from app.models.user import User

from app.schemas import ProductOut, StockUpdate


router = APIRouter(
    prefix="/api/products",
    tags=["products"],
)


# =========================================================
# VALID VALUES
# =========================================================

VALID_CATEGORIES = {
    "mens",
    "womens",
    "mens_accessories",
    "womens_accessories",
    "couples",
}

VALID_SIZES = {
    "XS",
    "S",
    "M",
    "L",
    "XL",
    "XXL",
}


# =========================================================
# IMAGE UPLOAD SETTINGS
# =========================================================

UPLOAD_DIR = os.path.join(
    "uploads",
    "products",
)

os.makedirs(
    UPLOAD_DIR,
    exist_ok=True,
)

ALLOWED_IMAGE_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
}

MAX_IMAGE_SIZE = 5 * 1024 * 1024  # 5 MB


# =========================================================
# GET ALL PRODUCTS
# =========================================================

@router.get(
    "",
    response_model=List[ProductOut],
)
def list_products(
    category: Optional[str] = None,
    db: Session = Depends(get_db),
):
    """
    Get all products.

    Optional:
        ?category=mens
        ?category=womens
        ?category=mens_accessories
        ?category=womens_accessories
        ?category=couples
    """

    query = db.query(Product)

    if category:

        if category not in VALID_CATEGORIES:
            raise HTTPException(
                status_code=400,
                detail=(
                    f"Invalid category. "
                    f"Allowed categories: "
                    f"{sorted(VALID_CATEGORIES)}"
                ),
            )

        query = query.filter(
            Product.category == category
        )

    return (
        query
        .order_by(Product.created_at.desc())
        .all()
    )


# =========================================================
# GET SINGLE PRODUCT
# =========================================================

@router.get(
    "/{product_id}",
    response_model=ProductOut,
)
def get_product(
    product_id: UUID,
    db: Session = Depends(get_db),
):

    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    return product


# =========================================================
# CREATE PRODUCT
# =========================================================

@router.post(
    "",
    response_model=ProductOut,
)
async def create_product(

    # -----------------------------------------------------
    # PRODUCT INFORMATION
    # -----------------------------------------------------

    name: str = Form(...),

    category: str = Form(...),

    price: float = Form(...),

    description: Optional[str] = Form(None),

    sizes: str = Form("[]"),

    in_stock: bool = Form(True),

    # -----------------------------------------------------
    # PRODUCT IMAGE
    # -----------------------------------------------------

    image: Optional[UploadFile] = File(None),

    # -----------------------------------------------------
    # ADMIN AUTH
    # -----------------------------------------------------

    admin: User = Depends(require_admin),

    db: Session = Depends(get_db),
):
    """
    Create a new product.

    Request type:
        multipart/form-data

    Fields:
        name
        category
        price
        description
        sizes
        in_stock
        image
    """

    # =====================================================
    # VALIDATE NAME
    # =====================================================

    name = name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Product name is required",
        )

    # =====================================================
    # VALIDATE CATEGORY
    # =====================================================

    if category not in VALID_CATEGORIES:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Invalid category. "
                f"Allowed categories: "
                f"{sorted(VALID_CATEGORIES)}"
            ),
        )

    # =====================================================
    # VALIDATE PRICE
    # =====================================================

    if price < 0:
        raise HTTPException(
            status_code=400,
            detail="Price cannot be negative",
        )

    # =====================================================
    # VALIDATE SIZES
    # =====================================================

    try:
        selected_sizes = json.loads(sizes)

    except json.JSONDecodeError:
        raise HTTPException(
            status_code=400,
            detail="Invalid sizes format",
        )

    if not isinstance(selected_sizes, list):
        raise HTTPException(
            status_code=400,
            detail="Sizes must be a list",
        )

    # Remove duplicate sizes
    selected_sizes = list(
        dict.fromkeys(selected_sizes)
    )

    invalid_sizes = [
        size
        for size in selected_sizes
        if size not in VALID_SIZES
    ]

    if invalid_sizes:
        raise HTTPException(
            status_code=400,
            detail=(
                f"Invalid sizes: {invalid_sizes}. "
                f"Allowed sizes: "
                f"{sorted(VALID_SIZES)}"
            ),
        )

    # =====================================================
    # IMAGE UPLOAD
    # =====================================================

    image_url = None
    file_path = None

    if image:

        original_filename = (
            image.filename or ""
        )

        extension = os.path.splitext(
            original_filename
        )[1].lower()

        # -------------------------------------------------
        # Validate extension
        # -------------------------------------------------

        if extension not in ALLOWED_IMAGE_EXTENSIONS:

            raise HTTPException(
                status_code=400,
                detail=(
                    "Invalid image format. "
                    "Only JPG, JPEG, PNG and WEBP "
                    "images are allowed."
                ),
            )

        try:

            # ---------------------------------------------
            # Read image
            # ---------------------------------------------

            contents = await image.read()

            # ---------------------------------------------
            # Validate file size
            # ---------------------------------------------

            if len(contents) > MAX_IMAGE_SIZE:

                raise HTTPException(
                    status_code=400,
                    detail=(
                        "Image size cannot exceed 5 MB."
                    ),
                )

            # ---------------------------------------------
            # Generate unique filename
            # ---------------------------------------------

            filename = (
                f"{uuid4().hex}{extension}"
            )

            file_path = os.path.join(
                UPLOAD_DIR,
                filename,
            )

            # ---------------------------------------------
            # Save image
            # ---------------------------------------------

            with open(
                file_path,
                "wb",
            ) as buffer:

                buffer.write(contents)

            # ---------------------------------------------
            # URL saved in database
            # ---------------------------------------------

            image_url = (
                f"/uploads/products/{filename}"
            )

        except HTTPException:
            raise

        except Exception as error:

            raise HTTPException(
                status_code=500,
                detail=(
                    f"Failed to upload image: "
                    f"{str(error)}"
                ),
            )

    # =====================================================
    # CREATE DATABASE PRODUCT
    # =====================================================

    product = Product(
        name=name,
        category=category,
        price=price,
        description=description,
        image_url=image_url,
        sizes=selected_sizes,
        in_stock=in_stock,
    )

    db.add(product)

    # =====================================================
    # SAVE TO DATABASE
    # =====================================================

    try:

        db.commit()

        db.refresh(product)

    except Exception as error:

        db.rollback()

        # ---------------------------------------------
        # Delete image if database save fails
        # ---------------------------------------------

        if file_path:

            try:

                if os.path.exists(file_path):
                    os.remove(file_path)

            except Exception:
                pass

        raise HTTPException(
            status_code=500,
            detail=(
                f"Failed to save product: "
                f"{str(error)}"
            ),
        )

    return product


# =========================================================
# UPDATE STOCK
# =========================================================

@router.patch(
    "/{product_id}/stock",
    response_model=ProductOut,
)
def set_stock(

    product_id: UUID,

    payload: StockUpdate,

    admin: User = Depends(require_admin),

    db: Session = Depends(get_db),
):

    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:

        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    product.in_stock = payload.in_stock

    db.commit()

    db.refresh(product)

    return product


# =========================================================
# DELETE PRODUCT
# =========================================================

@router.delete(
    "/{product_id}",
)
def delete_product(

    product_id: UUID,

    admin: User = Depends(require_admin),

    db: Session = Depends(get_db),
):

    product = (
        db.query(Product)
        .filter(Product.id == product_id)
        .first()
    )

    if not product:

        raise HTTPException(
            status_code=404,
            detail="Product not found",
        )

    # =====================================================
    # DELETE PRODUCT IMAGE
    # =====================================================

    if product.image_url:

        filename = os.path.basename(
            product.image_url
        )

        image_path = os.path.join(
            UPLOAD_DIR,
            filename,
        )

        try:

            if os.path.exists(image_path):
                os.remove(image_path)

        except Exception:
            pass

    # =====================================================
    # DELETE DATABASE RECORD
    # =====================================================

    db.delete(product)

    db.commit()

    return {
        "deleted": True,
        "product_id": str(product_id),
    }