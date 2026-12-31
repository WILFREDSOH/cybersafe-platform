from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Path, Query, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.routing import APIRoute

from cybersafe_api.api.v1.dependencies import CurrentUser, DbSession
from cybersafe_api.api.v1.schemas.assets import (
    AssetCreate,
    AssetFilters,
    AssetPage,
    AssetPatch,
    AssetResponse,
)
from cybersafe_api.application.assets import ArchivedAssetError, AssetNotFoundError, AssetService
from cybersafe_api.infrastructure.database.repositories.asset import AssetRepository


class AssetRoute(APIRoute):
    def get_route_handler(self):
        handler = super().get_route_handler()

        async def handle(request: Request):
            try:
                return await handler(request)
            except RequestValidationError:
                # Validation errors may contain private text submitted by the user.
                raise HTTPException(422, "Données de l’actif invalides.") from None
            except AssetNotFoundError:
                raise HTTPException(404, "Actif introuvable.") from None
            except ArchivedAssetError:
                raise HTTPException(409, "Restaurez cet actif avant de le modifier.") from None

        return handle


router = APIRouter(
    prefix="/assets",
    tags=["Assets"],
    route_class=AssetRoute,
    responses={
        401: {"description": "Authentification requise"},
        404: {"description": "Actif introuvable"},
    },
)


async def get_repository(request: Request, user: CurrentUser, db: DbSession) -> AssetRepository:
    if "owner_id" in request.query_params or (
        not request.scope["route"].body_field and await request.body()
    ):
        raise HTTPException(422, "Paramètres inattendus.")
    return AssetRepository(db, user.id)


Repository = Annotated[AssetRepository, Depends(get_repository)]
AssetId = Annotated[int, Path(ge=1, le=2_147_483_647)]


@router.post("", response_model=AssetResponse, status_code=status.HTTP_201_CREATED)
def create_asset(data: AssetCreate, repository: Repository):
    return AssetService(repository).create(**data.model_dump())


@router.get("", response_model=AssetPage)
def list_assets(filters: Annotated[AssetFilters, Query()], repository: Repository):
    items, total = repository.list_assets(**filters.model_dump())
    return AssetPage(items=items, total=total, page=filters.page, limit=filters.limit)


@router.get("/{asset_id}", response_model=AssetResponse)
def get_asset(asset_id: AssetId, repository: Repository):
    return AssetService(repository).get(asset_id)


@router.patch(
    "/{asset_id}", response_model=AssetResponse, responses={409: {"description": "Actif archivé"}}
)
def update_asset(asset_id: AssetId, data: AssetPatch, repository: Repository):
    return AssetService(repository).update(asset_id, data.model_dump(exclude_unset=True))


@router.post("/{asset_id}/archive", response_model=AssetResponse)
def archive_asset(asset_id: AssetId, repository: Repository):
    return AssetService(repository).set_archived(asset_id, archived=True)


@router.post("/{asset_id}/restore", response_model=AssetResponse)
def restore_asset(asset_id: AssetId, repository: Repository):
    return AssetService(repository).set_archived(asset_id, archived=False)
