from datetime import UTC, datetime

from cybersafe_api.domain.assets import Category, Importance
from cybersafe_api.infrastructure.database.models import Asset
from cybersafe_api.infrastructure.database.repositories.asset import AssetRepository


class AssetNotFoundError(Exception):
    pass


class ArchivedAssetError(Exception):
    pass


class AssetService:
    def __init__(self, repository: AssetRepository) -> None:
        self.repository = repository

    def create(
        self,
        *,
        name: str,
        category: Category,
        importance: Importance,
        operating_system: str | None,
        description: str | None,
    ) -> Asset:
        return self.repository.save(
            Asset(
                owner_id=self.repository.owner_id,
                name=name,
                category=category,
                importance=importance,
                operating_system=operating_system,
                description=description,
            )
        )

    def get(self, asset_id: int, *, lock: bool = False) -> Asset:
        asset = self.repository.get(asset_id, lock=lock)
        if asset is None:
            raise AssetNotFoundError
        return asset

    def update(self, asset_id: int, changes: dict[str, object]) -> Asset:
        asset = self.get(asset_id, lock=True)
        if asset.archived_at is not None:
            raise ArchivedAssetError
        for field in ("name", "category", "importance", "operating_system", "description"):
            if field in changes:
                setattr(asset, field, changes[field])
        return self.repository.save(asset)

    def set_archived(self, asset_id: int, *, archived: bool) -> Asset:
        asset = self.get(asset_id, lock=True)
        if archived == (asset.archived_at is not None):
            return asset
        asset.archived_at = datetime.now(UTC) if archived else None
        return self.repository.save(asset)
