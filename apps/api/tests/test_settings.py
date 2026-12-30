from unittest.mock import MagicMock

import pytest
from pydantic import ValidationError

from cybersafe_api.config import Settings
from cybersafe_api.infrastructure.database.connection import engine, verify_test_database


def test_settings_ignore_working_directory(tmp_path, monkeypatch):
    expected_database = Settings().postgres_db
    (tmp_path / ".env").write_text("POSTGRES_DB=cybersafe_test")
    monkeypatch.chdir(tmp_path)
    assert Settings().postgres_db == expected_database


@pytest.mark.parametrize(
    "values",
    [
        {"jwt_secret_key": "short"},
        {"jwt_algorithm": "none"},
        {"jwt_access_token_expire_minutes": 0},
        {"postgres_db": "cybersafe_test"},
        {"test_postgres_password": None},
        {"test_postgres_password": "same", "postgres_password": "same"},
    ],
)
def test_invalid_settings(values):
    with pytest.raises(ValidationError):
        Settings(**values)


def test_database_password_is_preserved_and_hidden():
    password = "example@:/%#"
    settings = Settings(app_env="development", postgres_password=password)
    assert settings.database_url.password == password
    assert password not in repr(settings)
    assert password not in str(settings.database_url)


def test_database_isolation():
    assert engine.url.host == "127.0.0.1"
    assert engine.url.port == 5433
    with engine.connect() as connection:
        assert connection.exec_driver_sql("SELECT current_database()").scalar() == "cybersafe_test"


@pytest.mark.parametrize("name", ["POSTGRES_PASSWORD", "JWT_SECRET_KEY"])
def test_missing_secret(monkeypatch, name):
    monkeypatch.delenv(name, raising=False)
    with pytest.raises(ValidationError) as error:
        Settings(_env_file=None)
    assert (name.lower(),) in [item["loc"] for item in error.value.errors()]


@pytest.mark.parametrize("identity", [("other", "cybersafe_test"), ("cybersafe_test", "other")])
def test_unexpected_database_or_role_is_rejected(identity):
    connection = MagicMock()
    cursor = connection.cursor.return_value.__enter__.return_value
    cursor.fetchone.return_value = identity
    with pytest.raises(RuntimeError, match="Unexpected test database or role"):
        verify_test_database(connection, None)
