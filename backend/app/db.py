from supabase import create_client
from . import config

# uses the service key so only ever use this on the backend
supabase = create_client(config.SUPABASE_URL, config.SUPABASE_SERVICE_KEY)


def upload_image(user_id: str, filename: str, data: bytes, content_type: str) -> str:
    path = f"{user_id}/{filename}" # each user gets there own folder
    supabase.storage.from_(config.STORAGE_BUCKET).upload(
        path, data, {"content-type": content_type, "upsert": "true"}
    )
    # public url so anyone with the link can see it, should prob make this private
    return supabase.storage.from_(config.STORAGE_BUCKET).get_public_url(path)
