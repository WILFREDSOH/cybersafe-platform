from functools import lru_cache
from pathlib import Path
from typing import Literal, Self

from pydantic import Field, SecretStr, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict
from sqlalchemy import URL

ENV_FILE = Path(__file__).resolve().parents[5] / ".env"
TEST_DATABASE = "cybersafe_test"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True,
    )

    app_env: Literal["development", "test", "production"] = "development"
    postgres_host: str = "127.0.0.1"
    postgres_port: int = Field(default=5432, ge=1, le=65535)
    postgres_db: str = Field(min_length=1)
    postgres_user: str = Field(min_length=1)
    postgres_password: SecretStr = Field(min_length=1)
    test_postgres_password: SecretStr | None = None

    jwt_secret_key: SecretStr = Field(min_length=32)
    jwt_algorithm: Literal["HS256"] = "HS256"
    jwt_access_token_expire_minutes: int = Field(default=30, gt=0)

    @model_validator(mode="after")
    def validate_database(self) -> Self:
        if self.postgres_db == TEST_DATABASE:
            raise ValueError("Reserved test database name")
        if self.app_env == "test" and (
            not self.test_postgres_password or self.test_postgres_password == self.postgres_password
        ):
            raise ValueError("A separate test password is required")
        return self

    @property
    def database_url(self) -> URL:
        if self.app_env == "test":
            assert self.test_postgres_password is not None
            return URL.create(
                "postgresql+psycopg",
                username=TEST_DATABASE,
                password=self.test_postgres_password.get_secret_value(),
                host="127.0.0.1",
                port=5433,
                database=TEST_DATABASE,
            )
        return URL.create(
            "postgresql+psycopg",
            username=self.postgres_user,
            password=self.postgres_password.get_secret_value(),
            host=self.postgres_host,
            port=self.postgres_port,
            database=self.postgres_db,
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
