# no LLM here, just scores outfits on colour and formality

from itertools import combinations, product # gives every combination, picking one item from each list. 
from typing import List
from ..models import Garment, Category

TOP = {Category.shirt, Category.tshirt}
BOTTOM = {Category.pants, Category.shorts}
LAYERS = {Category.jacket}
ACCESSORIES = {Category.accessory}

# colours that go with anything
NEUTRALS = {"white", "black", "grey", "gray", "navy", "beige", "cream", "tan", "denim", "blue"}


def _color_score(a: str, b: str) -> float:
    a, b = a.lower(), b.lower()
    if a in NEUTRALS or b in NEUTRALS:
        return 1.0
    if a == b:
        return 0.6 # same colour head to toe looks bad
    return 0.75


# bigger gap in formality = lower score, eg hoodie + suit trousers
def _formality_score(items: List[Garment]) -> float:
    vals = [g.formality for g in items]
    spread = max(vals) - min(vals) # biggest it can be is 4 (5 - 1)
    return max(0.0, 1.0 - spread * 0.25)


def _by_cat(garments: List[Garment], cats: set) -> List[Garment]:
    return [g for g in garments if g.category in cats]
"""
list comprehension line 34 of:
result = []
for g in garments:
    if g.category in cats:
        result.append(g)
return result
"""

def generate_outfits(garments: List[Garment], max_results: int = 40) -> List[dict]:
    tops = _by_cat(garments, TOP)
    bottoms = _by_cat(garments, BOTTOM)
    layers = _by_cat(garments, LAYERS) + [None] # None so no jacket is a option too
    shoes = _by_cat(garments, {Category.shoes})
    accessories = _by_cat(garments, ACCESSORIES) + [None]

    # try every top + bottom + layer + shoes + accessory combo
    scored = []
    for outfit in product(tops, bottoms, layers, shoes or [None], accessories or [None]):
        items = [item for item in outfit if item is not None]
        # every pair of items, eg shirt+jeans, shirt+shoes, jeans+shoes. then take the average
        pairs = list(combinations(items, 2))
        color_score = sum(_color_score(a.primary_color, b.primary_color) for a, b in pairs) / len(pairs)
        # colour is 60%, formality is 40%
        score = (
            color_score * 0.6
            + _formality_score(items) * 0.4
        )
        scored.append((score, [g.id for g in items]))

    # best first, then only keep the top few
    scored.sort(key=lambda x: x[0], reverse=True)
    out = []
    for score, ids in scored[:max_results]:
        out.append({"garment_ids": ids, "score": round(score, 3)})
    return out
