from sqlalchemy import func, select
from sqlalchemy.orm import Session

from cybersafe_api.domain.assets import Category, Importance
from cybersafe_api.infrastructure.database.models import Asset


class AssetRepository:
    def __init__(self, session: Session, owner_id: int) -> None:
        self.session = session
        self.owner_id = owner_id

    def get(self, asset_id: int, *, lock: bool = False) -> Asset | None:
        statement = select(Asset).where(Asset.owner_id == self.owner_id, Asset.id == asset_id)
        if lock:
            statement = statement.with_for_update()
        return self.session.scalar(statement)

    def list_assets(
        self,
        *,
        page: int,
        limit: int,
        search: str,
        category: Category | None,
        importance: Importance | None,
        archived: bool,
    ) -> tuple[list[Asset], int]:
        filters = [
            Asset.owner_id == self.owner_id,
            Asset.archived_at.is_not(None) if archived else Asset.archived_at.is_(None),
        ]
        if search:
            filters.append(Asset.name.icontains(search, autoescape=True))
        if category:
            filters.append(Asset.category == category)
        if importance:
            filters.append(Asset.importance == importance)
        total = self.session.scalar(select(func.count()).select_from(Asset).where(*filters))
        statement = (
            select(Asset)
            .where(*filters)
            .order_by(Asset.created_at.desc(), Asset.id.desc())
            .offset((page - 1) * limit)
            .limit(limit)
        )
        return list(self.session.scalars(statement)), total or 0

    def save(self, asset: Asset) -> Asset:
        self.session.add(asset)
        self.session.commit()
        self.session.refresh(asset)
        return asset
