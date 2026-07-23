import os
from dotenv import load_dotenv

load_dotenv()  # loads variables from .env file

# All secrets come from environment variables — never hardcode.
SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_SERVICE_KEY = os.environ.get("SUPABASE_SERVICE_KEY", "")  # backend-only, keeps RLS bypass server-side

# Not used for local JWT verification (see deps.get_current_user_id) — Supabase
# projects can sign with either the legacy HS256 shared secret or newer ES256
# keys, and verifying only the HS256 case locally would silently break auth
# for any project using key rotation. Kept for when JWKS-based local
# verification is added; until then, auth is checked via the Supabase API.
SUPABASE_JWT_SECRET = os.environ.get("SUPABASE_JWT_SECRET", "")

ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY", "")       # garment tagging (not yet implemented)
REPLICATE_API_TOKEN = os.environ.get("REPLICATE_API_TOKEN", "")   # virtual try-on (not yet implemented)

STORAGE_BUCKET = "wardrobe"

# Comma-separated list of allowed frontend origins, e.g.
# "http://localhost:5173,https://aiwardrobe.example.com"
CORS_ORIGINS = [
    origin.strip()
    for origin in os.environ.get(
        "CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]