import re
from datetime import UTC, datetime, timedelta

import jwt

from cybersafe_api.config import get_settings


def _validate_subject(subject: str) -> None:
    if (
        not isinstance(subject, str)
        or not re.fullmatch(r"[1-9][0-9]{0,9}", subject)
        or int(subject) > 2_147_483_647
    ):
        raise jwt.InvalidTokenError("Invalid user ID")


def create_access_token(subject: str) -> str:
    """Create a JWT access token for the given subject."""
    _validate_subject(subject)
    settings = get_settings()

    now = datetime.now(UTC)
    expires_at = now + timedelta(minutes=settings.jwt_access_token_expire_minutes)

    payload = {
        "sub": subject,
        "iat": now,
        "exp": expires_at,
    }

    return jwt.encode(
        payload,
        settings.jwt_secret_key.get_secret_value(),
        algorithm=settings.jwt_algorithm,
    )


def decode_access_token(token: str) -> dict:
    """Decode and validate a JWT access token."""
    settings = get_settings()

    if not re.fullmatch(r"[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+){2}", token):
        raise jwt.InvalidTokenError("Malformed token")

    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key.get_secret_value(),
            algorithms=[settings.jwt_algorithm],
            options={"require": ["sub", "iat", "exp"]},
        )
    except (TypeError, ValueError, OverflowError, RecursionError) as exc:
        raise jwt.InvalidTokenError("Malformed token") from exc

    _validate_subject(payload["sub"])
    if any(type(payload[name]) is not int for name in ("iat", "exp")):
        raise jwt.InvalidTokenError("Invalid timestamps")
    return payload
