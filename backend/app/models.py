# pydantic models, they describe the shape of the data
# fastapi uses them to check requests and send back an error if somethings wrong
from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


# the only categories allowed, enum = fixed list of values
class Category(str, Enum):
    shirt = "shirt"
    tshirt = "tshirt"
    pants = "pants"
    shorts = "shorts"
    jacket = "jacket"
    shoes = "shoes"
    accessory = "accessory"


class Gender(str, Enum):
    male = "male"
    female = "female"
    other = "other"


# profile
# what the user can change, everything is optional so they can update just one thing
class ProfileUpdate(BaseModel):
    age: Optional[int] = Field(None, ge=13, le=120) # ge = at least 13, le = at most 120
    gender: Optional[Gender] = None
    style_prefs: Optional[List[str]] = None  # e.g. ["smart-casual", "streetwear"]


# full profile, same as above plus id and email
class Profile(ProfileUpdate):
    id: str
    email: str


# clothes
# the tags you pick when uploading
class GarmentTags(BaseModel):
    category: Category
    primary_color: str
    formality: int = Field(ge=1, le=5)  # 1 = casual, 5 = formal
    season: List[str] = []
    pattern: str = "solid"  # solid, striped, etc


# a full garment from the database, the tags plus its ids and image
class Garment(GarmentTags):
    id: str
    user_id: str
    image_url: str


# outfits
# not used yet, for picking outfits by occasion or season later
class OutfitRequest(BaseModel):
    occasion: Optional[str] = None
    season: Optional[str] = None
    exclude_garment_ids: List[str] = []


# not used yet either
class Outfit(BaseModel):
    garment_ids: List[str]
    rationale: Optional[str] = None


# what the frontend sends to swap one item in an outfit
class SwapRequest(BaseModel):
    current_garment_ids: List[str] # the items in the outfit now
    swap_category: Category  # what to swap
