from supabase import create_client, Client
from . import config

# supabase client (only use on the backend)
# starts as None and gets made the first time its needed
_admin: Client | None = None


# gives back the supabase client, makes it only once and reuses it after
def admin() -> Client:
    global _admin # use the _admin from the top of the file, not a new one
    if _admin is None:
        _admin = create_client(config.SUPABASE_URL, config.SUPABASE_SERVICE_KEY)
    return _admin


def upload_image(user_id: str, filename: str, data: bytes, content_type: str) -> str:
    # upload image to storage and return its url
    path = f"{user_id}/{filename}" # each user gets there own folder
    admin().storage.from_(config.STORAGE_BUCKET).upload(
        path, data, {"content-type": content_type, "upsert": "true"} # upsert = overwrite if file already exists
    )
    # public url, anyone with the link can see the image
    return admin().storage.from_(config.STORAGE_BUCKET).get_public_url(path)
