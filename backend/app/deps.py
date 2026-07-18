import httpx
from fastapi import Header, HTTPException
from . import config


def get_current_user_id(authorization: str = Header(...)) -> str:
    """
    Verify the Supabase-issued JWT by asking Supabase's auth server to validate it.
    Works with both HS256 and the newer ES256 signing keys, since we don't verify
    the signature ourselves — Supabase does. We only ever read the token, never
    handle passwords.
    """
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing bearer token")
    token = authorization.split(" ", 1)[1]

    # Ask Supabase who this token belongs to.
    resp = httpx.get(
        f"{config.SUPABASE_URL}/auth/v1/user",
        headers={
            "Authorization": f"Bearer {token}",
            "apikey": config.SUPABASE_SERVICE_KEY,
        },
        timeout=10,
    )
    if resp.status_code != 200:
        raise HTTPException(401, "Invalid or expired token")

    user = resp.json()
    user_id = user.get("id")
    if not user_id:
        raise HTTPException(401, "Token missing user id")
    return user_id