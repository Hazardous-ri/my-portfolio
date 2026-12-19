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

import secrets
import warnings

# Values that ship in .env.example / README or were old code defaults.
# Anyone can read these on GitHub, so they must never unlock the admin.
_PLACEHOLDER_PASSWORDS = {"", "admin", "change-me-now", "pick-a-strong-password"}
_PLACEHOLDER_SECRETS = {
    "",
    "dev-insecure-key-change-me",
    "please-generate-a-long-random-string",
    "paste-the-generated-string-here",
}

ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "").strip()
ADMIN_ENABLED = ADMIN_PASSWORD not in _PLACEHOLDER_PASSWORDS
if not ADMIN_ENABLED:
    warnings.warn(
        "ADMIN_PASSWORD is missing or still a placeholder; admin login is DISABLED. "
        "Set a real password in backend/.env and restart.",
        stacklevel=1,
    )

SECRET_KEY = os.getenv("SECRET_KEY", "").strip()
if SECRET_KEY in _PLACEHOLDER_SECRETS:
    # A random key per run is safe: tokens just stop working after a restart.
    SECRET_KEY = secrets.token_hex(32)
    warnings.warn(
        "SECRET_KEY is missing or still a placeholder; using a random key for this run. "
        "Set a real SECRET_KEY in backend/.env so logins survive restarts.",
        stacklevel=1,
    )

TOKEN_MAX_AGE = 60 * 60 * 12  # 12 hours

_serializer = URLSafeTimedSerializer(SECRET_KEY, salt="portfolio-admin")


def check_password(password: str) -> bool:
    """Timing-safe comparison so attackers can't guess the password by
    measuring how long the check takes.
    Always fails while the password is unset or a known placeholder."""
    if not ADMIN_ENABLED:
        return False
    return hmac.compare_digest((password or "").encode(), ADMIN_PASSWORD.encode())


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
