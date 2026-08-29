from fastapi import APIRouter

from cybersafe_api.api.v1.schemas.analysis import (
    AnalysisRequest,
    AnalysisResponse,
)
from cybersafe_api.domain.analysis.services.analysis_service import AnalysisService
from cybersafe_api.domain.analysis.value_objects.risk_factor import RiskFactor

router = APIRouter(
    prefix="/analysis",
    tags=["Analysis"],
)


@router.post(
    "",
    response_model=AnalysisResponse,
)
async def analyze(request: AnalysisRequest) -> AnalysisResponse:
    """Analyze security factors and return the resulting risk level."""
    factors = [
        RiskFactor(
            name=factor.name,
            score=factor.score,
            weight=factor.weight,
        )
        for factor in request.factors
    ]

    result = AnalysisService.create_result(
        factors=factors,
        summary=request.summary,
    )

    return AnalysisResponse(
        score=result.score,
        risk_level=result.risk_level,
        summary=result.summary,
    )
