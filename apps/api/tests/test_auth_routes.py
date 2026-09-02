from uuid import uuid4

from fastapi.testclient import TestClient

from cybersafe_api.main import app

client = TestClient(app)


def unique_email() -> str:
    return f"test-{uuid4()}@example.com"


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
