import pytest
from pydantic import ValidationError

from cybersafe_api.api.v1.schemas.auth import RegisterRequest, UserResponse


def test_register_request_accepts_valid_data() -> None:
    request = RegisterRequest(
        email="wilfred@example.com",
        password="StrongPassword123!",
        first_name="Wilfred",
        last_name="Fotsing",
    )

    assert request.email == "wilfred@example.com"
    assert request.password == "StrongPassword123!"
    assert request.first_name == "Wilfred"
    assert request.last_name == "Fotsing"


def test_register_request_rejects_invalid_email() -> None:
    with pytest.raises(ValidationError):
        RegisterRequest(
            email="not-an-email",
            password="StrongPassword123!",
            first_name="Wilfred",
            last_name="Fotsing",
        )


def test_register_request_rejects_short_password() -> None:
    with pytest.raises(ValidationError):
        RegisterRequest(
            email="wilfred@example.com",
            password="short",
            first_name="Wilfred",
            last_name="Fotsing",
        )


def test_register_request_rejects_empty_first_name() -> None:
    with pytest.raises(ValidationError):
        RegisterRequest(
            email="wilfred@example.com",
            password="StrongPassword123!",
            first_name="",
            last_name="Fotsing",
        )


def test_register_request_rejects_empty_last_name() -> None:
    with pytest.raises(ValidationError):
        RegisterRequest(
            email="wilfred@example.com",
            password="StrongPassword123!",
            first_name="Wilfred",
            last_name="",
        )


def test_user_response_does_not_expose_password() -> None:
    user = UserResponse(
        id=1,
        email="wilfred@example.com",
        first_name="Wilfred",
        last_name="Fotsing",
    )

    response_data = user.model_dump()

    assert "password" not in response_data
    assert "password_hash" not in response_data
