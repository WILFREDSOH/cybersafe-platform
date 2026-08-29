import pytest

from cybersafe_api.domain.analysis.services.analysis_service import AnalysisService
from cybersafe_api.domain.analysis.value_objects.risk_factor import RiskFactor
from cybersafe_api.domain.analysis.value_objects.risk_level import RiskLevel


@pytest.mark.parametrize(
    ("score", "expected_level"),
    [
        (0, RiskLevel.LOW),
        (24, RiskLevel.LOW),
        (25, RiskLevel.MEDIUM),
        (49, RiskLevel.MEDIUM),
        (50, RiskLevel.HIGH),
        (74, RiskLevel.HIGH),
        (75, RiskLevel.CRITICAL),
        (100, RiskLevel.CRITICAL),
    ],
)
def test_determine_risk_level(score: int, expected_level: RiskLevel) -> None:
    assert AnalysisService.determine_risk_level(score) == expected_level


def test_determine_risk_level_rejects_invalid_score() -> None:
    with pytest.raises(ValueError, match="between 0 and 100"):
        AnalysisService.determine_risk_level(101)


def test_create_result_builds_analysis_result() -> None:
    factors = [
        RiskFactor(
            name="password_security",
            score=20,
            weight=0.20,
        ),
        RiskFactor(
            name="network_exposure",
            score=80,
            weight=0.25,
        ),
        RiskFactor(
            name="configuration",
            score=30,
            weight=0.20,
        ),
        RiskFactor(
            name="software_security",
            score=70,
            weight=0.20,
        ),
        RiskFactor(
            name="data_protection",
            score=40,
            weight=0.15,
        ),
    ]

    result = AnalysisService.create_result(
        factors=factors,
        summary="The analyzed asset presents a moderate security risk.",
    )

    assert result.score == 50
    assert result.risk_level == RiskLevel.HIGH
    assert result.summary == (
        "The analyzed asset presents a moderate security risk."
    )
