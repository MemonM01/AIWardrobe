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


# ---- Profile ----
class ProfileUpdate(BaseModel):
    age: Optional[int] = Field(None, ge=13, le=120)
    gender: Optional[Gender] = None
    style_prefs: Optional[List[str]] = None  # e.g. ["smart-casual", "streetwear"]


class Profile(ProfileUpdate):
    id: str
    email: str


# ---- Garments ----
class GarmentTags(BaseModel):
    category: Category
    primary_color: str          # hex or name
    formality: int = Field(ge=1, le=5)   # 1 = very casual, 5 = formal
    season: List[str] = []      # ["spring","summer"...]
    pattern: str = "solid"      # solid, striped, checked, graphic...


class Garment(GarmentTags):
    id: str
    user_id: str
    image_url: str


# ---- Outfits ----
class OutfitRequest(BaseModel):
    occasion: Optional[str] = None      # "work", "casual", "night-out"
    season: Optional[str] = None
    exclude_garment_ids: List[str] = []


class Outfit(BaseModel):
    garment_ids: List[str]
    rationale: Optional[str] = None


class SwapRequest(BaseModel):
    current_garment_ids: List[str]
    swap_category: Category             # which slot to replace


# ---- Try-on ----
class TryOnRequest(BaseModel):
    garment_ids: List[str]
    mode: str = "flatlay"               # "flatlay" | "vton"