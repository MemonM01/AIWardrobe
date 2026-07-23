import uuid
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from ..deps import get_current_user_id
from ..models import Category
from .. import db

router = APIRouter(prefix="/garments", tags=["garments"])

ALLOWED = {"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp"}


@router.get("/categories")
def list_categories() -> list[str]:
    """Single source of truth for valid categories — the frontend fetches
    this instead of hardcoding its own copy of the Category enum."""
    return [c.value for c in Category]


@router.post("/")
async def upload_garment(
    file: UploadFile = File(...),
    category: Category = Form(...),
    primary_color: str = Form(...),
    formality: int = Form(3),
    pattern: str = Form("solid"),
    season: str = Form(""),          # comma-separated e.g. "spring,summer"
    user_id: str = Depends(get_current_user_id),
):
    if file.content_type not in ALLOWED:
        raise HTTPException(400, "Only JPEG/PNG/WebP allowed")
    data = await file.read()
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(400, "Max 8MB per image")

    # store the image
    fname = f"garments/{uuid.uuid4()}.{ALLOWED[file.content_type]}"
    url = db.upload_image(user_id, fname, data, file.content_type)

    # build row from the user-supplied tags (no AI)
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
    return row


@router.get("/")
def list_garments(user_id: str = Depends(get_current_user_id)):
    res = db.admin().table("garments").select("*").eq("user_id", user_id).execute()
    return res.data


@router.delete("/{garment_id}")
def delete_garment(garment_id: str, user_id: str = Depends(get_current_user_id)):
    db.admin().table("garments").delete().eq("id", garment_id)\
        .eq("user_id", user_id).execute()
    return {"deleted": garment_id}