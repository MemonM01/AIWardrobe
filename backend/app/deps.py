import httpx
from fastapi import Header, HTTPException
from . import config


# gets the user id from the login token, routes use this with Depends()
def get_current_user_id(authorization: str = Header(...)) -> str:
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing bearer token")
    token = authorization.split(" ", 1)[1]

    # ask supabase who the token belongs to
    # todo: check it here with the jwt secret instead, this is a extra request every time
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
