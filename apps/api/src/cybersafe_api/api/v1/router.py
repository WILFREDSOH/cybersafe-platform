from fastapi import APIRouter

from cybersafe_api.api.v1.analysis import router as analysis_router
from cybersafe_api.api.v1.assets import router as assets_router
from cybersafe_api.api.v1.auth import router as auth_router

router = APIRouter(prefix="/api/v1")

router.include_router(analysis_router)
router.include_router(auth_router)
router.include_router(assets_router)
