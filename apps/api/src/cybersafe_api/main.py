from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from cybersafe_api.api.v1.router import router as api_router

app = FastAPI(
    title="CyberSafe API",
    description="API backend for the CyberSafe cybersecurity platform.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/health")
async def health_check() -> dict[str, str]:
    """Return the current API health status."""
    return {
        "status": "ok",
        "service": "cybersafe-api",
    }
