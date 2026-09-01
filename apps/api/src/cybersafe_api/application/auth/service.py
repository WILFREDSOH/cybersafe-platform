from cybersafe_api.infrastructure.database.models.user import User
from cybersafe_api.infrastructure.database.repositories.user import UserRepository
from cybersafe_api.security.password import hash_password


class UserAlreadyExistsError(Exception):
    """Raised when attempting to register an already existing user."""


class AuthService:
    """Application service for authentication-related operations."""

    def __init__(self, user_repository: UserRepository) -> None:
        self.user_repository = user_repository

    def register(
        self,
        *,
        email: str,
        password: str,
        first_name: str,
        last_name: str,
    ) -> User:
        """Register a new user."""
        existing_user = self.user_repository.get_by_email(email)

        if existing_user is not None:
            raise UserAlreadyExistsError

        password_hash = hash_password(password)

        return self.user_repository.create(
            email=email,
            password_hash=password_hash,
            first_name=first_name,
            last_name=last_name,
        )
