import uuid # makes random unique ids
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from ..deps import get_current_user_id
from ..models import Category
from .. import db

# every route in here starts with /garments
router = APIRouter(prefix="/garments", tags=["garments"])

# allowed image types, and the file ending to use for each
ALLOWED = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}


# list of categories for the dropdown on the frontend, no login needed
@router.get("/categories")
def list_categories() -> list[str]:
    return [c.value for c in Category]


# upload a new garment, the data comes as form data because theres a file in it
@router.post("/")
async def upload_garment(
    file: UploadFile = File(...), # the photo, ... means its required
    category: Category = Form(...), # must be one of the Category values
    primary_color: str = Form(...),
    formality: int = Form(3), # 3 if not sent
    pattern: str = Form("solid"),
    season: str = Form(""),  # e.g. "spring,summer"
    user_id: str = Depends(get_current_user_id), # checks login first
):
    # check its an image we allow
    if file.content_type not in ALLOWED:
        raise HTTPException(400, "Only JPEG/PNG/WebP allowed")
    data = await file.read() # await = wait for the file to finish reading
    # 8MB max
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(400, "Max 8MB per image")

    # store the image, random name so files never clash
    fname = f"garments/{uuid.uuid4()}.{ALLOWED[file.content_type]}"
    url = db.upload_image(user_id, fname, data, file.content_type)

    # save to database
    # turn "spring, summer" into ["spring", "summer"]
    season_list = [s.strip() for s in season.split(",") if s.strip()]
    row = {
        "id": str(uuid.uuid4()),
        "user_id": user_id,
        "category": category.value,
        "primary_color": primary_color,
        "formality": formality,
        "pattern": pattern,
        "season": season_list,
        "image_url": url,
    }
    db.admin().table("garments").insert(row).execute()
    return row # send back the new garment


# get all garments for the logged in user
@router.get("/")
def list_garments(user_id: str = Depends(get_current_user_id)):
    res = db.admin().table("garments").select("*").eq("user_id", user_id).execute() # .eq = where user_id matches
    return res.data


# delete one garment, the id comes from the url
@router.delete("/{garment_id}")
def delete_garment(garment_id: str, user_id: str = Depends(get_current_user_id)):
    # checks id and user_id so a user can only delete there own stuff
    db.admin().table("garments").delete().eq("id", garment_id)\
        .eq("user_id", user_id).execute()
    return {"deleted": garment_id}
