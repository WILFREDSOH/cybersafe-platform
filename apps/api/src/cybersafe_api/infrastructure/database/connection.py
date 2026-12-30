from sqlalchemy import create_engine, event
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from cybersafe_api.config.settings import TEST_DATABASE, get_settings


class Base(DeclarativeBase):
    """Base class for all SQLAlchemy models."""


settings = get_settings()
engine = create_engine(settings.database_url, pool_pre_ping=True)


def verify_test_database(connection, _record) -> None:
    with connection.cursor() as cursor:
        cursor.execute("SELECT current_database(), current_user")
        if cursor.fetchone() != (TEST_DATABASE, TEST_DATABASE):
            raise RuntimeError("Unexpected test database or role")
    connection.rollback()


if settings.app_env == "test":
    event.listen(engine, "connect", verify_test_database)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)


def get_db():
    """Provide a database session for FastAPI dependencies."""
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
