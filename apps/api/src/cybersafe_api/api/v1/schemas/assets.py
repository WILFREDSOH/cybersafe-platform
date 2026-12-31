import re
from datetime import datetime
from typing import Annotated, Self

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from cybersafe_api.domain.assets import Category, Importance

AssetName = Annotated[str, Field(min_length=1, max_length=120)]
SECRET = re.compile(
    r"-----BEGIN [^-]*PRIVATE KEY-----|(?:password|mot de passe|secret|api[_ -]?key|token)\s*[:=]|://[^/\s]+:[^/\s]+@",
    re.IGNORECASE,
)


class AssetFields(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    operating_system: str | None = Field(None, max_length=100)
    description: str | None = Field(None, max_length=1000)

    @field_validator("name", "operating_system", "description", check_fields=False)
    @classmethod
    def validate_text(cls, value: str | None) -> str | None:
        if value and ("\x00" in value or SECRET.search(value)):
            raise ValueError("Invalid asset text")
        return value or None


class AssetCreate(AssetFields):
    name: AssetName
    category: Category
    importance: Importance


class AssetPatch(AssetFields):
    name: AssetName | None = None
    category: Category | None = None
    importance: Importance | None = None

    @model_validator(mode="after")
    def validate_patch(self) -> Self:
        if not self.model_fields_set:
            raise ValueError("At least one field is required")
        for field in self.model_fields_set & {"name", "category", "importance"}:
            if getattr(self, field) is None:
                raise ValueError("Required asset fields cannot be cleared")
        return self


class AssetFilters(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    page: int = Field(1, ge=1, le=1_000_000)
    limit: int = Field(12, ge=1, le=100)
    search: str = Field("", max_length=120, pattern=r"^[^\x00]*$")
    category: Category | None = None
    importance: Importance | None = None
    archived: bool = False


class AssetResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    category: Category
    importance: Importance
    operating_system: str | None
    description: str | None
    created_at: datetime
    updated_at: datetime
    archived_at: datetime | None


class AssetPage(BaseModel):
    items: list[AssetResponse]
    total: int
    page: int
    limit: int
