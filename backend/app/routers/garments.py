import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from ..deps import get_current_user_id
from ..models import Category
from .. import db

router = APIRouter(prefix="/garments", tags=["garments"]) # every url in this file starts with /garments

# image types that are allowed, and the file ending for each
ALLOWED = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}

# @ endpoints

# uploads a new garment with its photo
@router.post("/")
async def upload_garment(
    file: UploadFile = File(...),
    category: Category = Form(...),
    primary_color: str = Form(...),
    formality: int = Form(3),
    pattern: str = Form("solid"),
    season: str = Form(""),
    user_id: str = Depends(get_current_user_id),
):
    # only allow images
    if file.content_type not in ALLOWED:
        raise HTTPException(400, "Only JPEG/PNG/WebP allowed")
    # read the photo and make sure its not over 8mb
    data = await file.read()
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(400, "Max 8MB per image")

    # give the photo a random name and save it in storage
    fname = f"garments/{uuid.uuid4()}.{ALLOWED[file.content_type]}"
    url = db.upload_image(user_id, fname, data, file.content_type)

    # turn "spring,summer" into a list
    season_list = [s.strip() for s in season.split(",") if s.strip()]
    # the new row for the garments table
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
    # saves it in the table
    db.supabase.table("garments").insert(row).execute()
    # sends the new garment back to the frontend
    return row

# gets all the users clothes
@router.get("/")
def list_garments(user_id: str = Depends(get_current_user_id)):
    # get every row in the garments table that belongs to this user
    res = db.supabase.table("garments").select("*").eq("user_id", user_id).execute()
    return res.data

# deletes one garment
@router.delete("/{garment_id}")
def delete_garment(garment_id: str, user_id: str = Depends(get_current_user_id)):
    # deletes the row, checks the user too so you cant delete someone elses
    db.supabase.table("garments").delete().eq("id", garment_id)\
        .eq("user_id", user_id).execute()
    # tells the frontend which one got deleted
    return {"deleted": garment_id}
