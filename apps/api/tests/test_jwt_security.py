import jwt
import pytest

from cybersafe_api.security.jwt import (
    create_access_token,
    decode_access_token,
)


def test_create_and_decode_access_token():
    token = create_access_token("user-123")

    payload = decode_access_token(token)

    assert payload["sub"] == "user-123"
    assert "iat" in payload
    assert "exp" in payload


def test_invalid_signature_is_rejected():
    token = jwt.encode(
        {"sub": "attacker"},
        "wrong-secret-that-is-at-least-32-bytes-long",
        algorithm="HS256",
    )

    with pytest.raises(jwt.InvalidSignatureError):
        decode_access_token(token)
