from unittest.mock import Mock

import pytest

from cybersafe_api.application.assets import ArchivedAssetError, AssetNotFoundError, AssetService
from cybersafe_api.infrastructure.database.models import Asset
from cybersafe_api.infrastructure.database.repositories.asset import AssetRepository


def test_missing_asset():
    repository = Mock(spec=AssetRepository)
    repository.get.return_value = None
    with pytest.raises(AssetNotFoundError):
        AssetService(repository).get(123)
    repository.save.assert_not_called()


def test_archive_is_idempotent_and_blocks_edits():
    repository = Mock(spec=AssetRepository)
    asset = Asset(owner_id=1, name="PC")
    repository.get.return_value = asset
    service = AssetService(repository)
    service.set_archived(1, archived=True)
    assert asset.archived_at is not None
    service.set_archived(1, archived=True)
    with pytest.raises(ArchivedAssetError):
        service.update(1, {"name": "Laptop"})
    repository.save.assert_called_once_with(asset)
    assert asset.name == "PC"
