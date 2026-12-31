from fastapi import APIRouter, HTTPException, status

from cybersafe_api.api.v1.dependencies import CurrentUser, DbSession
from cybersafe_api.api.v1.schemas.auth import (
    LoginRequest,
    RegisterRequest,
    TokenResponse,
    UserResponse,
)
from cybersafe_api.application.auth import (
    AuthService,
    InvalidCredentialsError,
    UserAlreadyExistsError,
)
from cybersafe_api.infrastructure.database.repositories.user import UserRepository

router = APIRouter(prefix="/auth", tags=["Authentication"])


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


@router.post(
    "/login",
    response_model=TokenResponse,
    status_code=status.HTTP_200_OK,
)
def login(
    request: LoginRequest,
    db: DbSession,
) -> TokenResponse:
    """Authenticate a CyberSafe user and return an access token."""
    service = AuthService(UserRepository(db))

    try:
        access_token = service.login(
            email=str(request.email),
            password=request.password,
        )
    except InvalidCredentialsError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email ou mot de passe incorrect.",
            headers={"WWW-Authenticate": "Bearer"},
        ) from None

    return TokenResponse(access_token=access_token)


@router.get("/me", response_model=UserResponse, responses={401: {"description": "Non authentifié"}})
def read_current_user(current_user: CurrentUser) -> UserResponse:
    """Return the authenticated user's profile."""
    return UserResponse.model_validate(current_user)
