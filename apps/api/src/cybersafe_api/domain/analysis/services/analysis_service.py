from cybersafe_api.domain.analysis.entities.analysis_result import AnalysisResult
from cybersafe_api.domain.analysis.services.risk_score_calculator import (
    RiskScoreCalculator,
)
from cybersafe_api.domain.analysis.value_objects.risk_factor import RiskFactor
from cybersafe_api.domain.analysis.value_objects.risk_level import RiskLevel


class AnalysisService:
    """Provides domain logic for evaluating security analyses."""

    @staticmethod
    def determine_risk_level(score: int) -> RiskLevel:
        """Determine the risk level associated with a security score."""
        if not 0 <= score <= 100:
            raise ValueError("Analysis score must be between 0 and 100.")

        if score < 25:
            return RiskLevel.LOW

        if score < 50:
            return RiskLevel.MEDIUM

        if score < 75:
            return RiskLevel.HIGH

        return RiskLevel.CRITICAL

    @classmethod
    def create_result(
        cls,
        factors: list[RiskFactor],
        summary: str,
    ) -> AnalysisResult:
        """Create an analysis result from weighted risk factors."""
        score = RiskScoreCalculator.calculate_weighted_score(factors)
        risk_level = cls.determine_risk_level(score)

        return AnalysisResult(
            score=score,
            risk_level=risk_level,
            summary=summary,
        )
