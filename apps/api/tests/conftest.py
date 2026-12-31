import os
import secrets

import pytest
from sqlalchemy.orm import Session


def pytest_configure(config):
    os.environ["APP_ENV"] = "test"
    os.environ["JWT_SECRET_KEY"] = secrets.token_urlsafe(48)

    from cybersafe_api.infrastructure.database.connection import engine, settings

    if settings.app_env != "test" or engine.url != settings.database_url:
        raise pytest.UsageError("Refusing to run with a non-test engine")
    with engine.connect():
        pass


@pytest.fixture(autouse=True)
def isolated_database():
    from cybersafe_api.infrastructure.database.connection import engine, get_db
    from cybersafe_api.main import app

    with engine.connect() as connection:
        transaction = connection.begin()

        def override_db():
            with Session(bind=connection, join_transaction_mode="create_savepoint") as session:
                yield session

        app.dependency_overrides[get_db] = override_db
        try:
            yield connection
        finally:
            app.dependency_overrides.pop(get_db)
            transaction.rollback()
