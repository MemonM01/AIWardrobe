# makes outfits from the user's clothes (no AI)
import random
from itertools import product
from typing import List, Optional
from ..models import Garment, Category

# clothing groups
TOP_CATS = {Category.shirt, Category.tshirt}
BOTTOM_CATS = {Category.pants, Category.shorts}
LAYER_CATS = {Category.jacket}
ACCESSORY_CATS = {Category.accessory}

# colours that go with anything
NEUTRALS = {"white", "black", "grey", "gray", "navy", "beige", "cream", "tan", "denim", "blue"}


# how well two colours go together
def _color_score(a: str, b: str) -> float:
    a, b = a.lower(), b.lower()
    if a in NEUTRALS or b in NEUTRALS:
        return 1.0
    if a == b:
        return 0.6
    return 0.75


# lower score if items are very different in formality
def _formality_score(items: List[Garment]) -> float:
    vals = [g.formality for g in items]
    spread = max(vals) - min(vals)
    return max(0.0, 1.0 - spread * 0.25)


# get clothes in these categories
def _by_cat(garments: List[Garment], cats: set) -> List[Garment]:
    return [g for g in garments if g.category in cats]


def generate_outfits(garments: List[Garment], max_results: int = 5) -> List[dict]:
    tops = _by_cat(garments, TOP_CATS)
    bottoms = _by_cat(garments, BOTTOM_CATS)
    layers = _by_cat(garments, LAYER_CATS) + [None]
    shoes = _by_cat(garments, {Category.shoes})
    accessories = _by_cat(garments, ACCESSORY_CATS)

    # try every top + bottom + layer combo
    scored = []
    for top, bottom, layer in product(tops, bottoms, layers):
        items = [top, bottom] + ([layer] if layer else [])
        if shoes:
            items = items + [random.choice(shoes)]
        if accessories:
            items = items + [random.choice(accessories)]
        score = (
            _color_score(top.primary_color, bottom.primary_color) * 0.6
            + _formality_score(items) * 0.4
        )
        scored.append((score, [g.id for g in items]))

    # best first, skip duplicates
    scored.sort(key=lambda x: x[0], reverse=True)
    seen, out = set(), []
    for score, ids in scored:
        key = tuple(sorted(ids))
        if key in seen:
            continue
        seen.add(key)
        out.append({"garment_ids": ids, "score": round(score, 3)})
        if len(out) >= max_results:
            break
    return out


def swap_slot(garments: List[Garment], current_ids: List[str],
              swap_category: Category) -> List[dict]:
    # find other clothes to replace one item in the outfit
    current = [g for g in garments if g.id in current_ids]
    kept = [g for g in current if g.category != swap_category]
    candidates = [g for g in garments
                  if g.category == swap_category and g.id not in current_ids]

    ranked = []
    for c in candidates:
        others = [g.primary_color for g in kept]
        cscore = sum(_color_score(c.primary_color, o) for o in others) / max(len(others), 1)
        ranked.append((cscore, c.id))
    ranked.sort(key=lambda x: x[0], reverse=True)
    return [{"garment_id": gid, "score": round(s, 3)} for s, gid in ranked]