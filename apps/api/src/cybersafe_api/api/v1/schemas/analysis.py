from pydantic import BaseModel, Field

from cybersafe_api.domain.analysis.value_objects.risk_level import RiskLevel


class RiskFactorRequest(BaseModel):
    """Request payload for an individual security risk factor."""

    name: str = Field(min_length=1)
    score: int = Field(ge=0, le=100)
    weight: float = Field(ge=0, le=1)


class AnalysisRequest(BaseModel):
    """Request payload for a security analysis."""

    factors: list[RiskFactorRequest] = Field(min_length=1)
    summary: str = Field(min_length=1)


class AnalysisResponse(BaseModel):
    """Response returned after a security analysis."""

    score: int
    risk_level: RiskLevel
    summary: str
