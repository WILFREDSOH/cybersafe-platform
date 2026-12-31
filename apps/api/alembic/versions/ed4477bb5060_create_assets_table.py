"""create assets table

Revision ID: ed4477bb5060
Revises: 83315ad932dc
Create Date: 2026-12-31 06:01:21.137141

"""

from collections.abc import Sequence

from alembic import op
import sqlalchemy as sa


revision: str = "ed4477bb5060"
down_revision: str | Sequence[str] | None = "83315ad932dc"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "assets",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("owner_id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=120), nullable=False),
        sa.Column(
            "category",
            sa.Enum(
                "computer",
                "smartphone",
                "tablet",
                "network",
                "online_account",
                "iot_device",
                "website",
                "server",
                "storage",
                "other",
                name="ck_assets_category",
                native_enum=False,
                create_constraint=True,
            ),
            nullable=False,
        ),
        sa.Column(
            "importance",
            sa.Enum(
                "low",
                "medium",
                "high",
                "critical",
                name="ck_assets_importance",
                native_enum=False,
                create_constraint=True,
            ),
            nullable=False,
        ),
        sa.Column("operating_system", sa.String(length=100), nullable=True),
        sa.Column("description", sa.String(length=1000), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("archived_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("length(trim(name)) > 0", name="ck_assets_name"),
        sa.ForeignKeyConstraint(["owner_id"], ["users.id"], ondelete="RESTRICT"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index(
        "ix_assets_owner_created", "assets", ["owner_id", "created_at", "id"], unique=False
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index("ix_assets_owner_created", table_name="assets")
    op.drop_table("assets")
