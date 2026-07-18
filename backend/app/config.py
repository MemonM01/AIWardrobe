import os
from dotenv import load_dotenv

load_dotenv()  # loads variables from .env file

# All secrets come from environment variables — never hardcode.
SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_ANON_KEY = os.environ.get("SUPABASE_ANON_KEY", "")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")  # backend-only, keeps RLS bypass server-side
SUPABASE_JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET", "")    # to verify user JWTs

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")       # garment tagging
REPLICATE_API_TOKEN = os.environ.get("REPLICATE_API_TOKEN", "")    # phase-2 VTON

STORAGE_BUCKET = "wardrobe"