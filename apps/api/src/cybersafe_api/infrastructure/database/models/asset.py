from __future__ import annotations

from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import CheckConstraint, DateTime, Enum, ForeignKey, Index, String, column, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from cybersafe_api.domain.assets import Category, Importance
from cybersafe_api.infrastructure.database.connection import Base

if TYPE_CHECKING:
    from .user import User


class Asset(Base):
    __tablename__ = "assets"
    __table_args__ = (
        CheckConstraint(column("category").in_(list(Category)), name="ck_assets_category"),
        CheckConstraint(column("importance").in_(list(Importance)), name="ck_assets_importance"),
        CheckConstraint("length(trim(name)) > 0", name="ck_assets_name"),
        Index("ix_assets_owner_created", "owner_id", "created_at", "id"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    owner_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="RESTRICT"))
    owner: Mapped[User] = relationship(back_populates="assets")
    name: Mapped[str] = mapped_column(String(120))
    category: Mapped[Category] = mapped_column(
        Enum(
            Category,
            native_enum=False,
            values_callable=lambda members: [item.value for item in members],
        )
    )
    importance: Mapped[Importance] = mapped_column(
        Enum(
            Importance,
            native_enum=False,
            values_callable=lambda members: [item.value for item in members],
        )
    )
    operating_system: Mapped[str | None] = mapped_column(String(100))
    description: Mapped[str | None] = mapped_column(String(1000))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    archived_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
