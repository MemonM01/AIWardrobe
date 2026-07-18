from fastapi import APIRouter, Depends
from ..deps import get_current_user_id
from ..models import Garment
from ..services import outfit_logic
from .. import db

router = APIRouter(prefix="/outfits", tags=["outfits"])


def _load_garments(user_id: str) -> list[Garment]:
    res = db.admin().table("garments").select("*").eq("user_id", user_id).execute()
    return [Garment(**r) for r in res.data]


@router.post("/generate")
def generate(user_id: str = Depends(get_current_user_id)):
    garments = _load_garments(user_id)
    return outfit_logic.generate_outfits(garments)


@router.post("/swap")
def swap(current_ids: list[str], swap_category: str,
         user_id: str = Depends(get_current_user_id)):
    garments = _load_garments(user_id)
    from ..models import Category
    return outfit_logic.swap_slot(garments, current_ids, Category(swap_category))