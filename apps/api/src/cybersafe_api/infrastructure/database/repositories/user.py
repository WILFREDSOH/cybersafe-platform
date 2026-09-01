from sqlalchemy import select
from sqlalchemy.orm import Session

from cybersafe_api.infrastructure.database.models.user import User


class UserRepository:
    """Repository for User persistence operations."""

    def __init__(self, session: Session) -> None:
        self.session = session

    def get_by_email(self, email: str) -> User | None:
        """Return a user by email, or None if it does not exist."""
        statement = select(User).where(User.email == email)

        return self.session.scalar(statement)

    def get_by_id(self, user_id: int) -> User | None:
        """Return a user by ID, or None if it does not exist."""
        statement = select(User).where(User.id == user_id)

        return self.session.scalar(statement)

    def create(
        self,
        *,
        email: str,
        password_hash: str,
        first_name: str,
        last_name: str,
    ) -> User:
        """Create and persist a new user."""
        user = User(
            email=email,
            password_hash=password_hash,
            first_name=first_name,
            last_name=last_name,
        )

        self.session.add(user)
        self.session.commit()
        self.session.refresh(user)

        return user
