from fastapi import APIRouter, Depends
from ..deps import get_current_user_id
from ..models import Garment, SwapRequest
from ..services import outfit_logic
from .. import db

# every route in here starts with /outfits
router = APIRouter(prefix="/outfits", tags=["outfits"])


# get the users clothes from the database and turn each row into a Garment
def _load_garments(user_id: str) -> list[Garment]:
    res = db.admin().table("garments").select("*").eq("user_id", user_id).execute()
    return [Garment(**r) for r in res.data] # **r passes each column in as a field


# make outfits from the users clothes
@router.post("/generate")
def generate(user_id: str = Depends(get_current_user_id)):
    garments = _load_garments(user_id)
    return outfit_logic.generate_outfits(garments) # scoring happens in outfit_logic.py


# swap one item in a outfit (no button for this on the frontend yet)
@router.post("/swap")
def swap(body: SwapRequest, user_id: str = Depends(get_current_user_id)): # body is checked against SwapRequest
    garments = _load_garments(user_id)
    return outfit_logic.swap_slot(garments, body.current_garment_ids, body.swap_category)
