from uuid import uuid4

from fastapi.testclient import TestClient

from cybersafe_api.main import app

client = TestClient(app)


def unique_email() -> str:
    return f"test-{uuid4()}@example.com"


def register_user(
    *,
    email: str | None = None,
    password: str = "StrongPassword123!",
) -> str:
    user_email = email or unique_email()

    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": user_email,
            "password": password,
            "first_name": "Wilfred",
            "last_name": "Test",
        },
    )

    assert response.status_code == 201

    return user_email


def test_register_user_returns_created_user() -> None:
    email = unique_email()

    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": email,
            "password": "StrongPassword123!",
            "first_name": "Wilfred",
            "last_name": "Test",
        },
    )

    assert response.status_code == 201

    data = response.json()

    assert data["email"] == email
    assert data["first_name"] == "Wilfred"
    assert data["last_name"] == "Test"
    assert "password" not in data
    assert "password_hash" not in data


def test_register_user_rejects_duplicate_email() -> None:
    email = unique_email()

    payload = {
        "email": email,
        "password": "StrongPassword123!",
        "first_name": "Wilfred",
        "last_name": "Test",
    }

    first_response = client.post(
        "/api/v1/auth/register",
        json=payload,
    )

    assert first_response.status_code == 201

    second_response = client.post(
        "/api/v1/auth/register",
        json=payload,
    )

    assert second_response.status_code == 409


def test_register_user_rejects_invalid_email() -> None:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": "pas-un-email",
            "password": "StrongPassword123!",
            "first_name": "Wilfred",
            "last_name": "Test",
        },
    )

    assert response.status_code == 422


def test_register_user_rejects_short_password() -> None:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "email": unique_email(),
            "password": "short",
            "first_name": "Wilfred",
            "last_name": "Test",
        },
    )

    assert response.status_code == 422


def test_login_user_returns_access_token() -> None:
    email = register_user()

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": email,
            "password": "StrongPassword123!",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["access_token"]


def test_login_user_rejects_wrong_password() -> None:
    email = register_user()

    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": email,
            "password": "WrongPassword123!",
        },
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Email ou mot de passe incorrect."


def test_login_user_rejects_unknown_email() -> None:
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": unique_email(),
            "password": "StrongPassword123!",
        },
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Email ou mot de passe incorrect."


def test_login_user_rejects_invalid_email() -> None:
    response = client.post(
        "/api/v1/auth/login",
        json={
            "email": "pas-un-email",
            "password": "StrongPassword123!",
        },
    )

    assert response.status_code == 422
