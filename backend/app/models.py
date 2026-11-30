from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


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
class ProfileUpdate(BaseModel):
    age: Optional[int] = Field(None, ge=13, le=120)
    gender: Optional[Gender] = None
    style_prefs: Optional[List[str]] = None  # e.g. ["smart-casual", "streetwear"]


class Profile(ProfileUpdate):
    id: str
    email: str


# clothes
class GarmentTags(BaseModel):
    category: Category
    primary_color: str
    formality: int = Field(ge=1, le=5)  # 1 = casual, 5 = formal
    season: List[str] = []
    pattern: str = "solid"  # solid, striped, etc


class Garment(GarmentTags):
    id: str
    user_id: str
    image_url: str


# outfits
class OutfitRequest(BaseModel):
    occasion: Optional[str] = None
    season: Optional[str] = None
    exclude_garment_ids: List[str] = []


class Outfit(BaseModel):
    garment_ids: List[str]
    rationale: Optional[str] = None


class SwapRequest(BaseModel):
    current_garment_ids: List[str]
    swap_category: Category  # what to swap