import os
from dotenv import load_dotenv

load_dotenv()  # loads variables from .env file

# keys from .env
SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")

# not used yet
SUPABASE_JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET", "")

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")  # not used yet
REPLICATE_API_TOKEN = os.environ.get("REPLICATE_API_TOKEN", "")  # not used yet

STORAGE_BUCKET = "wardrobe"

# frontend urls that can call the backend
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]