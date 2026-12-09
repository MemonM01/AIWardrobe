import httpx # used to send requests to supabase
from fastapi import Header, HTTPException
from . import config


# routes use this with Depends() so they know which user is calling
# Header(...) means the authorization header is required
def get_current_user_id(authorization: str = Header(...)) -> str:
    # get the user id from the login token
    # header should look like "Bearer <token>"
    if not authorization.startswith("Bearer "):
        raise HTTPException(401, "Missing bearer token")
    token = authorization.split(" ", 1)[1] # take the part after "Bearer "

    # ask supabase who this token belongs to
    resp = httpx.get(
        f"{config.SUPABASE_URL}/auth/v1/user",
        headers={
            "Authorization": f"Bearer {token}", # the users token
            "apikey": config.SUPABASE_SERVICE_KEY, # our key so supabase knows its our project
        },
        timeout=10, # give up after 10 seconds
    )
    # anything other than 200 means token is wrong or expired
    if resp.status_code != 200:
        raise HTTPException(401, "Invalid or expired token")

    user = resp.json()
    user_id = user.get("id")
    if not user_id:
        raise HTTPException(401, "Token missing user id")
    return user_id
