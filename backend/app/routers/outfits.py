from fastapi import APIRouter, Depends
from ..deps import get_current_user_id
from ..models import Garment
from ..services import outfit_logic
from .. import db

router = APIRouter(prefix="/outfits", tags=["outfits"]) # every url in this file starts with /outfits

# @ endpoints

# makes outfits from the users clothes
@router.post("/generate")
def generate(user_id: str = Depends(get_current_user_id)):
    # get all the users clothes from the garments table
    res = db.supabase.table("garments").select("*").eq("user_id", user_id).execute()
    # turn each row into a Garment
    garments = [Garment(**r) for r in res.data]
    # scores them and sends back the best outfits
    return outfit_logic.generate_outfits(garments)
