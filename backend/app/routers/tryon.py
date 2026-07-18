from fastapi import APIRouter

router = APIRouter(prefix="/tryon", tags=["tryon"])


@router.get("/")
def tryon_status() -> dict[str, str]:
    return {"module": "tryon"}
