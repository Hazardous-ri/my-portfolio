"""
auth.py
-------
Handles admin login. Kept deliberately simple and secure:

  * You set ADMIN_PASSWORD in the .env file.
  * When you log in, the server checks the password and hands back a signed
    "token" (a tamper-proof string) that expires after 12 hours.
  * Every admin action must send that token back. If it is missing, forged,
    or expired, the server rejects the request.

We use itsdangerous (pure-Python, no compiler needed on Windows) to sign
tokens, and hmac.compare_digest for a timing-safe password check.
"""
import os
import hmac
from fastapi import Header, HTTPException, status
from itsdangerous import URLSafeTimedSerializer, BadSignature, SignatureExpired

SECRET_KEY = os.getenv("SECRET_KEY", "dev-insecure-key-change-me")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin")
TOKEN_MAX_AGE = 60 * 60 * 12  # 12 hours

_serializer = URLSafeTimedSerializer(SECRET_KEY, salt="portfolio-admin")


def check_password(password: str) -> bool:
    """Timing-safe comparison so attackers can't guess the password by
    measuring how long the check takes."""
    return hmac.compare_digest(password or "", ADMIN_PASSWORD)


def create_token() -> str:
    return _serializer.dumps({"admin": True})


def _verify(token: str) -> bool:
    try:
        _serializer.loads(token, max_age=TOKEN_MAX_AGE)
        return True
    except (BadSignature, SignatureExpired):
        return False


def require_admin(authorization: str = Header(default="")) -> bool:
    """FastAPI dependency. Add it to any endpoint you want to protect:
        @app.post(..., dependencies=[Depends(require_admin)])
    Expects a header:  Authorization: Bearer <token>
    """
    token = ""
    if authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
    if not token or not _verify(token):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authorized. Please log in again.",
        )
    return True
