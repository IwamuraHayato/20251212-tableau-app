import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.endpoints import health

app = FastAPI(
    title="Tableau Dashboard App API",
    version=os.getenv("APP_VERSION", "0.1.0"),
    description="ヘルスチェックとモックAPIを提供するバックエンドサーバー",
)

# CORS設定
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "HEAD"],
    allow_headers=["*"],
)

# ルーター登録
app.include_router(health.router, prefix="/api/v1", tags=["health"])
