from fastapi.testclient import TestClient

from cybersafe_api.main import app

client = TestClient(app)


def test_create_analysis_returns_analysis_result() -> None:
    response = client.post(
        "/api/v1/analysis",
        json={
            "factors": [
                {
                    "name": "security",
                    "score": 30,
                    "weight": 1.0,
                },
            ],
            "summary": "The analyzed asset presents a moderate security risk.",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["score"] == 30
    assert data["risk_level"] == "medium"
    assert data["summary"] == (
        "The analyzed asset presents a moderate security risk."
    )


def test_create_analysis_accepts_critical_score() -> None:
    response = client.post(
        "/api/v1/analysis",
        json={
            "factors": [
                {
                    "name": "security",
                    "score": 90,
                    "weight": 1.0,
                },
            ],
            "summary": "The analyzed asset presents a critical security risk.",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["score"] == 90
    assert data["risk_level"] == "critical"
    assert data["summary"] == (
        "The analyzed asset presents a critical security risk."
    )


def test_create_analysis_rejects_empty_summary() -> None:
    response = client.post(
        "/api/v1/analysis",
        json={
            "factors": [
                {
                    "name": "security",
                    "score": 30,
                    "weight": 1.0,
                },
            ],
            "summary": "",
        },
    )

    assert response.status_code == 422


def test_create_analysis_rejects_empty_factors() -> None:
    response = client.post(
        "/api/v1/analysis",
        json={
            "factors": [],
            "summary": "The analyzed asset presents a moderate security risk.",
        },
    )

    assert response.status_code == 422


def test_create_analysis_rejects_invalid_factor_score() -> None:
    response = client.post(
        "/api/v1/analysis",
        json={
            "factors": [
                {
                    "name": "security",
                    "score": 120,
                    "weight": 1.0,
                },
            ],
            "summary": "Invalid score.",
        },
    )

    assert response.status_code == 422


def test_create_analysis_calculates_score_from_risk_factors() -> None:
    response = client.post(
        "/api/v1/analysis",
        json={
            "factors": [
                {
                    "name": "password_security",
                    "score": 20,
                    "weight": 0.20,
                },
                {
                    "name": "network_exposure",
                    "score": 80,
                    "weight": 0.25,
                },
                {
                    "name": "configuration",
                    "score": 30,
                    "weight": 0.20,
                },
                {
                    "name": "software_security",
                    "score": 70,
                    "weight": 0.20,
                },
                {
                    "name": "data_protection",
                    "score": 40,
                    "weight": 0.15,
                },
            ],
            "summary": "The analyzed asset presents a moderate security risk.",
        },
    )

    assert response.status_code == 200

    data = response.json()

    assert data["score"] == 50
    assert data["risk_level"] == "high"
    assert data["summary"] == (
        "The analyzed asset presents a moderate security risk."
    )
