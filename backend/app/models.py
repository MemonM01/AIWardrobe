from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum


# has to match the list in schema.sql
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


# all optional so you can update one thing at a time
class ProfileUpdate(BaseModel):
    age: Optional[int] = Field(None, ge=13, le=120)
    gender: Optional[Gender] = None
    style_prefs: Optional[List[str]] = None


class Garment(BaseModel):
    id: str
    user_id: str
    image_url: str
    category: Category
    primary_color: str
    formality: int = Field(ge=1, le=5) # 1 = super casual, 5 = formal
    season: List[str] = []
    pattern: str = "solid"
