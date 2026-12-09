import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from ..deps import get_current_user_id
from ..models import ProfileUpdate
from .. import db

# every route in here starts with /profile
router = APIRouter(prefix="/profile", tags=["profile"])


# get the logged in users profile
@router.get("/")
def get_profile(user_id: str = Depends(get_current_user_id)):
    # maybe_single = give one row or nothing, no error if its missing
    res = db.admin().table("users").select("*").eq("id", user_id).maybe_single().execute()
    if not res.data:
        raise HTTPException(404, "Profile not found — try signing out and back in")
    return res.data


# update age, gender or styles
@router.put("/")
def update_profile(body: ProfileUpdate, user_id: str = Depends(get_current_user_id)):
    # only keep the fields that were actualy sent, so we dont wipe the others
    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    db.admin().table("users").update(payload).eq("id", user_id).execute()
    return {"updated": list(payload.keys())} # tell the frontend which fields changed


# upload a body photo (no button for this on the frontend yet)
@router.post("/body-photo")
async def upload_body_photo(
    file: UploadFile = File(...),
    user_id: str = Depends(get_current_user_id),
):
    # not checking file type or size here yet like i do in garments.py
    data = await file.read()
    fname = f"body/{uuid.uuid4()}.jpg"
    url = db.upload_image(user_id, fname, data, file.content_type or "image/jpeg")
    # save the image link on the users row
    db.admin().table("users").update({"body_photo_url": url}).eq("id", user_id).execute()
    return {"body_photo_url": url}
