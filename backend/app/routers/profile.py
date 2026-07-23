import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from ..deps import get_current_user_id
from ..models import ProfileUpdate
from .. import db

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("/")
def get_profile(user_id: str = Depends(get_current_user_id)):
    res = db.admin().table("users").select("*").eq("id", user_id).maybe_single().execute()
    if not res.data:
        # Normally provisioned by the on_auth_user_created trigger (see schema.sql)
        # at sign-up; this only fires for accounts created before that trigger existed.
        raise HTTPException(404, "Profile not found — try signing out and back in")
    return res.data


@router.put("/")
def update_profile(body: ProfileUpdate, user_id: str = Depends(get_current_user_id)):
    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    db.admin().table("users").update(payload).eq("id", user_id).execute()
    return {"updated": list(payload.keys())}


@router.post("/body-photo")
async def upload_body_photo(
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
):
    data = await file.read()
    fname = f"body/{uuid.uuid4()}.jpg"
    url = db.upload_image(user_id, fname, data, file.content_type or "image/jpeg")
    db.admin().table("users").update({"body_photo_url": url}).eq("id", user_id).execute()
    return {"body_photo_url": url}