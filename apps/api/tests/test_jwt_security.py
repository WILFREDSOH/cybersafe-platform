import secrets
from time import time

import jwt
import pytest

from cybersafe_api.config import get_settings
from cybersafe_api.security.jwt import create_access_token, decode_access_token


@pytest.fixture
def claims():
    now = int(time())
    return {"sub": "123", "iat": now, "exp": now + 300}


def sign(claims, algorithm="HS256"):
    return jwt.encode(claims, get_settings().jwt_secret_key.get_secret_value(), algorithm=algorithm)


def test_create_and_decode_access_token():
    payload = decode_access_token(create_access_token("123"))
    assert payload["sub"] == "123"
    assert payload["iat"] < payload["exp"]


def test_invalid_signature_is_rejected(claims):
    token = jwt.encode(claims, secrets.token_urlsafe(48), algorithm="HS256")
    with pytest.raises(jwt.InvalidSignatureError):
        decode_access_token(token)


@pytest.mark.parametrize("name", ["sub", "iat", "exp"])
def test_missing_claim(claims, name):
    del claims[name]
    with pytest.raises(jwt.MissingRequiredClaimError):
        decode_access_token(sign(claims))


@pytest.mark.parametrize("subject", ["", "user-123", "0", "-1", "01", " 1", "１", "2147483648", 1])
def test_invalid_subject(claims, subject):
    with pytest.raises(jwt.InvalidTokenError):
        create_access_token(subject)
    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token(sign({**claims, "sub": subject}))


def test_expired_token(claims):
    claims["iat"] -= 600
    claims["exp"] -= 400
    with pytest.raises(jwt.ExpiredSignatureError):
        decode_access_token(sign(claims))


def test_future_issue_date(claims):
    claims["iat"] += 60
    with pytest.raises(jwt.ImmatureSignatureError):
        decode_access_token(sign(claims))


@pytest.mark.parametrize(
    "name, value", [("iat", []), ("iat", True), ("exp", "9999999999"), ("exp", {})]
)
def test_invalid_timestamps(claims, name, value):
    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token(sign({**claims, name: value}))


def test_disallowed_algorithm(claims):
    with pytest.raises(jwt.InvalidAlgorithmError):
        decode_access_token(sign(claims, "HS384"))


def test_malformed_token():
    with pytest.raises(jwt.InvalidTokenError):
        decode_access_token(create_access_token("123") + "!")
