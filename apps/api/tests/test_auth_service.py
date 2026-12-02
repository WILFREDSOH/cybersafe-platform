from unittest.mock import Mock

import pytest

from cybersafe_api.application.auth import (
    AuthService,
    InvalidCredentialsError,
    UserAlreadyExistsError,
)
from cybersafe_api.infrastructure.database.models.user import User
from cybersafe_api.security.jwt import decode_access_token
from cybersafe_api.security.password import hash_password


def test_register_creates_user_with_hashed_password() -> None:
    repository = Mock()
    repository.get_by_email.return_value = None

    created_user = User(
        id=1,
        email="wilfred@example.com",
        password_hash="hashed-password",
        first_name="Wilfred",
        last_name="Fotsing",
    )
    repository.create.return_value = created_user

    service = AuthService(repository)

    result = service.register(
        email="wilfred@example.com",
        password="PlainPassword123!",
        first_name="Wilfred",
        last_name="Fotsing",
    )

    assert result is created_user

    repository.get_by_email.assert_called_once_with("wilfred@example.com")

    repository.create.assert_called_once()
    call_kwargs = repository.create.call_args.kwargs

    assert call_kwargs["email"] == "wilfred@example.com"
    assert call_kwargs["first_name"] == "Wilfred"
    assert call_kwargs["last_name"] == "Fotsing"
    assert call_kwargs["password_hash"] != "PlainPassword123!"


def test_register_rejects_existing_email() -> None:
    repository = Mock()

    existing_user = User(
        id=1,
        email="wilfred@example.com",
        password_hash="existing-hash",
        first_name="Wilfred",
        last_name="Fotsing",
    )

    repository.get_by_email.return_value = existing_user

    service = AuthService(repository)

    with pytest.raises(UserAlreadyExistsError):
        service.register(
            email="wilfred@example.com",
            password="PlainPassword123!",
            first_name="Wilfred",
            last_name="Fotsing",
        )

    repository.create.assert_not_called()


def test_login_returns_access_token_for_valid_credentials() -> None:
    repository = Mock()

    # On utilise le vrai hash pour que verify_password fonctionne.

    password_hash = hash_password("PlainPassword123!")

    user = User(
        id=1,
        email="wilfred@example.com",
        password_hash=password_hash,
        first_name="Wilfred",
        last_name="Fotsing",
        is_active=True,
    )

    repository.get_by_email.return_value = user

    service = AuthService(repository)

    token = service.login(
        email="wilfred@example.com",
        password="PlainPassword123!",
    )

    payload = decode_access_token(token)

    assert payload["sub"] == "1"
    repository.get_by_email.assert_called_once_with("wilfred@example.com")


def test_login_rejects_invalid_password() -> None:
    repository = Mock()

    user = User(
        id=1,
        email="wilfred@example.com",
        password_hash=hash_password("CorrectPassword123!"),
        first_name="Wilfred",
        last_name="Fotsing",
        is_active=True,
    )

    repository.get_by_email.return_value = user

    service = AuthService(repository)

    with pytest.raises(InvalidCredentialsError):
        service.login(
            email="wilfred@example.com",
            password="WrongPassword123!",
        )


def test_login_rejects_unknown_email() -> None:
    repository = Mock()
    repository.get_by_email.return_value = None

    service = AuthService(repository)

    with pytest.raises(InvalidCredentialsError):
        service.login(
            email="unknown@example.com",
            password="PlainPassword123!",
        )


def test_login_rejects_inactive_user() -> None:
    repository = Mock()

    user = User(
        id=1,
        email="wilfred@example.com",
        password_hash=hash_password("PlainPassword123!"),
        first_name="Wilfred",
        last_name="Fotsing",
        is_active=False,
    )

    repository.get_by_email.return_value = user

    service = AuthService(repository)

    with pytest.raises(InvalidCredentialsError):
        service.login(
            email="wilfred@example.com",
            password="PlainPassword123!",
        )
