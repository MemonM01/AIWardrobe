from fastapi import APIRouter, Depends
from ..deps import get_current_user_id
from ..models import Garment, SwapRequest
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
def swap(body: SwapRequest, user_id: str = Depends(get_current_user_id)):
    garments = _load_garments(user_id)
    return outfit_logic.swap_slot(garments, body.current_garment_ids, body.swap_category)