"""
Health endpoint のテスト
"""

import pytest
from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_check():
    """
    ヘルスチェックエンドポイントが正常に応答することを確認
    """
    response = client.get("/api/v1/health")
    assert response.status_code == 200

    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data
    assert "version" in data
    assert data["version"] == "0.1.0"


@pytest.mark.asyncio
async def test_health_check_response_model():
    """
    ヘルスチェックのレスポンスモデルが正しいことを確認
    """
    response = client.get("/api/v1/health")
    assert response.status_code == 200

    data = response.json()
    # HealthResponse スキーマに必要なフィールドが全て含まれているか
    required_fields = {"status", "timestamp", "version"}
    assert set(data.keys()) == required_fields
