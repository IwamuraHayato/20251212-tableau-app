from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """ヘルスチェックレスポンススキーマ"""

    status: str = Field(..., description="サーバーステータス")
    timestamp: str = Field(..., description="ISO 8601形式のUTC時刻")
    version: str = Field(..., description="APIバージョン")

    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "status": "healthy",
                    "timestamp": "2024-12-13T12:34:56.789Z",
                    "version": "0.1.0",
                }
            ]
        }
    }
