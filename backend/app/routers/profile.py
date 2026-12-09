from fastapi import APIRouter, Depends, HTTPException
from ..deps import get_current_user_id
from ..models import ProfileUpdate
from .. import db

router = APIRouter(prefix="/profile", tags=["profile"]) # every url in this file starts with /profile

# @ endpoints

# gets the users profile, e.g age, gender and styles
@router.get("/")
def get_profile(user_id: str = Depends(get_current_user_id)): 
    # get this users row from the users table
    res = db.supabase.table("users").select("*").eq("id", user_id).maybe_single().execute()
    # if there is no row, 404 error
    if not res.data:
        raise HTTPException(404, "Profile not found, try signing out and back in")
    return res.data

# saves the profile when you press save
@router.put("/")
def update_profile(body: ProfileUpdate, user_id: str = Depends(get_current_user_id)): 
    # only save the boxes that arent empty
    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    # updates the users row in the table
    db.supabase.table("users").update(payload).eq("id", user_id).execute()
    # tells the frontend which things got saved
    return {"updated": list(payload.keys())}
