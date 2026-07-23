from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import config
from app.routers import garments, outfits, profile

app = FastAPI(title="aiwardrobe", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(profile.router)
app.include_router(garments.router)
app.include_router(outfits.router)


@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "aiwardrobe backend is running"}