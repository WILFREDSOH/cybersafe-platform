from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from cybersafe_api.api.v1.schemas.auth import RegisterRequest, UserResponse
from cybersafe_api.application.auth import AuthService, UserAlreadyExistsError
from cybersafe_api.infrastructure.database.connection import get_db
from cybersafe_api.infrastructure.database.repositories.user import UserRepository

router = APIRouter(prefix="/auth", tags=["Authentication"])

DbSession = Annotated[Session, Depends(get_db)]


@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(
    request: RegisterRequest,
    db: DbSession,
) -> UserResponse:
    """Register a new CyberSafe user."""
    service = AuthService(UserRepository(db))

    try:
        user = service.register(
            email=str(request.email),
            password=request.password,
            first_name=request.first_name,
            last_name=request.last_name,
        )
    except UserAlreadyExistsError:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Un utilisateur existe déjà avec cette adresse email.",
        ) from None

    return UserResponse.model_validate(user)
