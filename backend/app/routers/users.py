import uuid

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.config import settings
from app.core.security import get_current_user
from app.models.user import User

from supabase import create_client


router = APIRouter(
    prefix="/api/users",
    tags=["users"],
)


# Supabase client
supabase = create_client(
    settings.supabase_url,
    settings.supabase_service_key,
)


@router.post("/{user_id}/avatar")
async def upload_avatar(
    user_id: str,
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):

    # User can only upload their own avatar
    if str(user.id) != user_id:
        raise HTTPException(
            status_code=403,
            detail="You can only update your own avatar.",
        )

    # Validate file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(
            status_code=400,
            detail="Only image files are allowed.",
        )

    # Read file
    file_data = await file.read()

    # Maximum 5 MB
    if len(file_data) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="Image must be smaller than 5 MB.",
        )

    # Get file extension
    extension = ""

    if file.filename and "." in file.filename:
        extension = "." + file.filename.split(".")[-1].lower()

    # Generate unique filename
    filename = f"{uuid.uuid4()}{extension}"

    # Storage path
    storage_path = f"{user_id}/{filename}"

    try:
        # Upload to Supabase Storage
        supabase.storage.from_("avatars").upload(
            storage_path,
            file_data,
            {
                "content-type": file.content_type,
                "upsert": "true",
            },
        )

        # Get public URL
        public_url = supabase.storage.from_("avatars").get_public_url(
            storage_path
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Avatar upload failed: {str(e)}",
        )

    # Save URL to users table
    user.avatar_url = public_url

    db.commit()
    db.refresh(user)

    return {
        "message": "Avatar uploaded successfully.",
        "avatar_url": public_url,
    }