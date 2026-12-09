from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import config
from app.routers import garments, outfits, profile

# creates the fastapi backend app
app = FastAPI(title="aiwardrobe", version="0.1.0")

# allow the react frontend to call the backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS, # which websites can call it
    allow_credentials=True, # lets requests to carry the login info, e.g: token
    allow_methods=["*"], # which requests are allowed, GET, POST etc...
    allow_headers=["*"], # which extra headers are allowed, e.g authorization holding your token. 
)

# register the API routes
app.include_router(profile.router)
app.include_router(garments.router)
app.include_router(outfits.router)

# root end ppint, checks if the API is running
@app.get("/")
def read_root() -> dict[str, str]:
    return {"message": "aiwardrobe backend is running"}