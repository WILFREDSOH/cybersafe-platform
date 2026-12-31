import secrets
from time import time
from uuid import uuid4

import jwt
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import update

from cybersafe_api.config import get_settings
from cybersafe_api.infrastructure.database.models.user import User
from cybersafe_api.main import app
from cybersafe_api.security.jwt import create_access_token

client = TestClient(app)
url = "/api/v1/auth/me"


def assert_unauthorized(response):
    assert response.status_code == 401
    assert response.headers["WWW-Authenticate"] == "Bearer"
    assert response.json() == {"detail": "Authentification requise ou invalide."}


@pytest.mark.parametrize("authorization", [None, "Basic abc", "Bearer", "Bearer invalid"])
def test_missing_or_invalid_bearer(authorization):
    headers = {"Authorization": authorization} if authorization else {}
    assert_unauthorized(client.get(url, headers=headers))


def test_unknown_user():
    token = create_access_token("2147483647")
    assert_unauthorized(client.get(url, headers={"Authorization": f"Bearer {token}"}))


def test_profile_and_account_deactivation(isolated_database):
    credentials = {"email": f"{uuid4()}@example.com", "password": "StrongPassword123!"}
    names = {"first_name": "Marie", "last_name": "Test"}
    registration = client.post("/api/v1/auth/register", json={**credentials, **names})
    assert registration.status_code == 201
    user_id = registration.json()["id"]

    login = client.post("/api/v1/auth/login", json=credentials)
    assert login.status_code == 200
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}
    response = client.get(url, headers=headers)
    assert response.status_code == 200
    assert response.json() == {"id": user_id, "email": credentials["email"], **names}

    isolated_database.execute(update(User).where(User.id == user_id).values(is_active=False))
    assert_unauthorized(client.get(url, headers=headers))


@pytest.mark.parametrize("case", ["expired", "signature", "missing", "subject", "algorithm"])
def test_invalid_jwt_returns_bearer_challenge(case):
    now = int(time())
    claims = {"sub": "1", "iat": now - 60, "exp": now + 60}
    settings = get_settings()
    key = settings.jwt_secret_key.get_secret_value()
    algorithm = settings.jwt_algorithm
    if case == "expired":
        claims["exp"] = now - 1
    elif case == "signature":
        key = secrets.token_urlsafe(48)
    elif case == "missing":
        del claims["iat"]
    elif case == "subject":
        claims["sub"] = "-1"
    elif case == "algorithm":
        algorithm = "HS384"

    token = jwt.encode(claims, key, algorithm=algorithm)
    assert_unauthorized(client.get(url, headers={"Authorization": f"Bearer {token}"}))
