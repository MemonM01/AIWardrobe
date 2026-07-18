from supabase import create_client, Client
from . import config

# Service-role client for backend operations (bypasses RLS — keep server-side only).
_admin: Client | None = None


def admin() -> Client:
    global _admin
    if _admin is None:
        _admin = create_client(config.SUPABASE_URL, config.SUPABASE_SERVICE_KEY)
    return _admin


def upload_image(user_id: str, filename: str, data: bytes, content_type: str) -> str:
    """Upload bytes to Supabase Storage, return public URL."""
    path = f"{user_id}/{filename}"
    admin().storage.from_(config.STORAGE_BUCKET).upload(
        path, data, {"content-type": content_type, "upsert": "true"}
    )
    return admin().storage.from_(config.STORAGE_BUCKET).get_public_url(path)