import os
from dotenv import load_dotenv

load_dotenv()  # loads variables from .env file

# keys from .env
SUPABASE_URL = os.environ.get("SUPABASE_URL", "") # link to my supabase project
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY", "") # admin key, skips RLS so only keep it on backend

# not used yet, could use it to check the token here instead of asking supabase every time
SUPABASE_JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET", "")

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")  # not used yet
REPLICATE_API_TOKEN = os.environ.get("REPLICATE_API_TOKEN", "")  # not used yet

# name of the storage bucket in supabase where images go
STORAGE_BUCKET = "wardrobe"

# frontend urls that can call the backend
# reads CORS_ORIGINS from .env like "url1,url2", splits it on the comma
# and removes spaces. if its not set it uses the local vite urls
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip() # skip empty ones
]
