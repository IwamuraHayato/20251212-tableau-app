# 実装計画: プロジェクト立ち上げ（ミニマル版）

**ステータス**: ドラフト
**作成日**: 2024-12-13
**最終更新日**: 2024-12-13
**仕様書**: [spec.md](./spec.md)
**担当者**: 開発チーム

---

## アーキテクチャ概要

### 高レベル設計

このプロジェクトは、Tableauダッシュボードを埋め込むミニマルなフルスタックアプリケーションです。初期段階ではデータベースを使用せず、フロントエンドとバックエンドの基盤構築に焦点を当てます。

```
┌─────────────────────────────────┐
│   Next.js App Router            │
│   (Frontend - Port 3000)        │
│   - Tableau Embedding API v3    │
│   - TypeScript + Tailwind CSS   │
└──────────┬──────────────────────┘
           │ HTTP/REST API
           │ (fetch)
           ▼
┌─────────────────────────────────┐
│   FastAPI Server                │
│   (Backend - Port 8000)         │
│   - ヘルスチェックAPI            │
│   - Pydanticスキーマ             │
└─────────────────────────────────┘

外部依存:
- Tableau Embedding API v3 (CDN)
- GitHub Actions (CI/CD)
```

### コンポーネント図

```
Frontend (Next.js 15+)
├── app/
│   ├── layout.tsx                 # Tableau API スクリプト読み込み
│   ├── page.tsx                   # ホームページ (Tableauダッシュボード表示)
│   └── globals.css                # グローバルスタイル
├── components/
│   ├── tableau-dashboard.tsx      # <tableau-viz> コンポーネント
│   └── ui/                        # shadcn/ui コンポーネント
├── lib/
│   └── api-client.ts              # バックエンドAPI呼び出し
└── types/
    └── tableau.d.ts               # TypeScript型定義

Backend (FastAPI)
├── app/
│   ├── main.py                    # FastAPIエントリーポイント
│   ├── api/
│   │   └── v1/
│   │       └── endpoints/
│   │           └── health.py      # ヘルスチェックエンドポイント
│   └── schemas/
│       └── health.py              # Pydanticスキーマ
└── tests/
    └── api/
        └── test_health.py         # ヘルスチェックテスト
```

### データフロー

#### フローA: Tableauダッシュボード表示
1. ユーザーが`http://localhost:3000`にアクセス
2. Next.js App Routerが`app/page.tsx`をレンダリング（SSR）
3. `app/layout.tsx`でTableau Embedding API v3スクリプトを読み込み
4. `<TableauDashboard>`コンポーネントが`<tableau-viz>`要素をレンダリング
5. Tableau APIがCDNからダッシュボードデータを取得して表示
6. エラー発生時は`handleError`でフォールバックUIを表示

#### フローB: バックエンドAPI疎通確認
1. フロントエンドから`GET /api/v1/health`リクエスト
2. FastAPIが`app/api/v1/endpoints/health.py`を実行
3. Pydanticスキーマで`{"status": "healthy", "timestamp": "...", "version": "0.1.0"}`を返却
4. フロントエンドがレスポンスをパースして画面に表示

---

## 実装フェーズ

### フェーズ1: 基盤構築（スプリント1）
**目標**: フロントエンド・バックエンドのプロジェクト構造と開発環境を整備
**期間**: 2-3日

**成果物**:
- [ ] Next.jsプロジェクトの初期化（`create-next-app`）
- [ ] TypeScript strict mode設定
- [ ] Tailwind CSS + shadcn/uiセットアップ
- [ ] ESLint + Prettier設定
- [ ] FastAPIプロジェクト構造作成
- [ ] Ruff + MyPy設定
- [ ] `.env.example`ファイル作成
- [ ] `.gitignore`設定（`.env`, `.env.local`, `.env.*.local`を含む）

**成功基準**:
- `npm run dev`でフロントエンド起動（空のホームページ表示）
- `python -m uvicorn app.main:app --reload`でバックエンド起動（Swagger UI表示）
- TypeScript strict mode有効化（`tsconfig.json`）
- すべての設定ファイルがリポジトリにコミット済み

### フェーズ2: Tableau統合（スプリント2）
**目標**: Tableau Embedding API v3を使用したダッシュボード表示機能
**期間**: 1-2日

**成果物**:
- [ ] `app/layout.tsx`にTableau API v3スクリプト読み込み追加
- [ ] `components/tableau-dashboard.tsx`コンポーネント実装
- [ ] TypeScript型定義（`tableau-viz`カスタム要素）
- [ ] エラーハンドリング（エラーメッセージ + 再読込ボタン）
- [ ] `.env.local`に`NEXT_PUBLIC_TABLEAU_DASHBOARD_URL`設定
- [ ] `app/page.tsx`でTableauダッシュボード表示

**成功基準**:
- Tableau Publicダッシュボード（World Indicators）が正常に表示される
- レスポンシブデザインでダッシュボードが適切にリサイズ
- 読み込みエラー時にフォールバックUIが表示される
- ブラウザコンソールにエラーが表示されない

### フェーズ3: バックエンドAPI実装（スプリント2）
**目標**: ヘルスチェックAPIの実装とフロントエンドからの疎通確認
**期間**: 1日

**成果物**:
- [ ] FastAPIメインアプリケーション（`app/main.py`）
- [ ] CORS設定（`http://localhost:3000`のみ許可）
- [ ] ヘルスチェックエンドポイント（`GET /api/v1/health`）
- [ ] Pydanticスキーマ（`schemas/health.py`）
- [ ] フロントエンドAPIクライアント（`lib/api-client.ts`）
- [ ] UI疎通確認ボタン実装

**成功基準**:
- `GET /api/v1/health`が`200 OK`を返す
- レスポンスが仕様通り（`status`, `timestamp`, `version`）
- `timestamp`がISO 8601形式のUTC時刻
- フロントエンドから正常にAPIを呼び出せる

### フェーズ4: テストとCI/CD（スプリント3）
**目標**: 自動テスト・リント環境の構築とGitHub Actions統合
**期間**: 2日

**成果物**:
- [ ] フロントエンドユニットテスト（`<TableauDashboard>`コンポーネント）
- [ ] バックエンドユニットテスト（ヘルスチェックAPI - 100%カバレッジ）
- [ ] 統合テスト（フロントエンド→バックエンドAPI疎通）
- [ ] E2E最小検証（Playwright: `<tableau-viz>`要素存在確認）
- [ ] 既存GitHub Actions設定の検証（`pr-checks.yml`）
- [ ] package.json/requirements.txtバージョン固定

**成功基準**:
- フロントエンド: `npm run test`が合格（最低1テスト）
- バックエンド: `pytest --cov=app`が合格（カバレッジ100%）
- GitHub ActionsでCIが自動実行される
- すべてのリント・フォーマットチェックが合格

### フェーズ5: ドキュメントと最終検証（スプリント3）
**目標**: README整備と新規開発者向けオンボーディング文書作成
**期間**: 1日

**成果物**:
- [ ] README.md更新（環境構築手順、開発コマンド）
- [ ] VS Code推奨設定（`.vscode/settings.json`）
- [ ] 環境構築手順検証（新規開発者による30分以内の構築）
- [ ] `.env.example`の完全性確認
- [ ] 全成功基準の最終チェック

**成功基準**:
- READMEに従って新規開発者が30分以内に環境構築完了
- すべての成功基準が満たされている
- ドキュメントが完全で正確

---

## 技術設計

### バックエンド実装

#### FastAPIメインアプリケーション

**ファイル**: `backend/app/main.py`
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1.endpoints import health
import os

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

@app.get("/")
async def root():
    return {"message": "Tableau Dashboard App API"}
```

#### ヘルスチェックエンドポイント

**ファイル**: `backend/app/api/v1/endpoints/health.py`
```python
from fastapi import APIRouter
from app.schemas.health import HealthResponse
from datetime import datetime, timezone
import os

router = APIRouter()

@router.get("/health", response_model=HealthResponse)
async def health_check():
    """
    APIサーバーの稼働状態を確認するヘルスチェックエンドポイント

    Returns:
        HealthResponse: status, timestamp, version
    """
    return HealthResponse(
        status="healthy",
        timestamp=datetime.now(timezone.utc).isoformat(),
        version=os.getenv("APP_VERSION", "0.1.0")
    )
```

#### Pydanticスキーマ

**ファイル**: `backend/app/schemas/health.py`
```python
from pydantic import BaseModel, Field
from datetime import datetime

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
                    "version": "0.1.0"
                }
            ]
        }
    }
```

#### requirements.txt

**ファイル**: `backend/requirements.txt`
```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
pydantic==2.5.0
```

**ファイル**: `backend/requirements-dev.txt`
```txt
pytest==7.4.3
pytest-asyncio==0.21.1
pytest-cov==4.1.0
httpx==0.25.1
ruff==0.1.6
mypy==1.7.1
```

### フロントエンド実装

#### 型定義

**ファイル**: `frontend/src/types/tableau.d.ts`
```typescript
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'tableau-viz': React.DetailedHTMLProps<
        React.HTMLAttributes<HTMLElement> & {
          id?: string
          src: string
          width?: string
          height?: string
          'hide-tabs'?: boolean
          toolbar?: 'top' | 'bottom' | 'hidden'
          onError?: () => void
          onLoad?: () => void
        },
        HTMLElement
      >
    }
  }
}

export {}
```

#### APIクライアント

**ファイル**: `frontend/src/lib/api-client.ts`
```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface HealthResponse {
  status: string
  timestamp: string
  version: string
}

class ApiClient {
  private baseURL: string

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`)
    }

    return response.json()
  }

  async healthCheck(): Promise<HealthResponse> {
    return this.get<HealthResponse>('/api/v1/health')
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
```

#### Tableauダッシュボードコンポーネント

**ファイル**: `frontend/src/components/tableau-dashboard.tsx`
```typescript
'use client'

import { useState } from 'react'

interface TableauDashboardProps {
  dashboardUrl: string
}

export function TableauDashboard({ dashboardUrl }: TableauDashboardProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const handleError = () => {
    setError('Tableauダッシュボードの読み込みに失敗しました')
    setIsLoading(false)
  }

  const handleLoad = () => {
    setIsLoading(false)
    setError(null)
  }

  const handleReload = () => {
    setError(null)
    setIsLoading(true)
    window.location.reload()
  }

  return (
    <div className="w-full h-screen">
      {error ? (
        <div className="flex flex-col items-center justify-center h-full">
          <p className="text-red-500 mb-4">{error}</p>
          <button
            onClick={handleReload}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            再読込
          </button>
        </div>
      ) : (
        <>
          {isLoading && <div className="text-center p-4">読み込み中...</div>}
          <tableau-viz
            id="tableauViz"
            src={dashboardUrl}
            width="100%"
            height="100%"
            hide-tabs
            toolbar="bottom"
            onError={handleError}
            onLoad={handleLoad}
          />
        </>
      )}
    </div>
  )
}
```

#### ルートレイアウト

**ファイル**: `frontend/src/app/layout.tsx`
```typescript
import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Tableau Dashboard App',
  description: 'Tableauダッシュボード統合アプリケーション',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <head>
        <script
          type="module"
          src="https://public.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js"
          async
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
```

#### ホームページ

**ファイル**: `frontend/src/app/page.tsx`
```typescript
import { TableauDashboard } from '@/components/tableau-dashboard'

export default function Home() {
  const dashboardUrl = process.env.NEXT_PUBLIC_TABLEAU_DASHBOARD_URL ||
    'https://public.tableau.com/views/WorldIndicators/GDPpercapita'

  return (
    <main>
      <TableauDashboard dashboardUrl={dashboardUrl} />
    </main>
  )
}
```

#### package.json

**ファイル**: `frontend/package.json`
```json
{
  "name": "tableau-dashboard-frontend",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "type-check": "tsc --noEmit",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage"
  },
  "dependencies": {
    "next": "15.0.3",
    "react": "19.0.0",
    "react-dom": "19.0.0"
  },
  "devDependencies": {
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "typescript": "^5",
    "eslint": "^8",
    "eslint-config-next": "15.0.3",
    "prettier": "^3.1.0",
    "tailwindcss": "^3.4.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "jest": "^29.7.0",
    "@testing-library/react": "^14.1.2",
    "@testing-library/jest-dom": "^6.1.5",
    "jest-environment-jsdom": "^29.7.0"
  }
}
```

---

## テスト戦略

### ユニットテスト

#### バックエンド

**ファイル**: `backend/tests/api/test_health.py`
```python
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_health_check():
    """ヘルスチェックエンドポイントが正常なレスポンスを返すことを確認"""
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/v1/health")

    assert response.status_code == 200

    data = response.json()
    assert data["status"] == "healthy"
    assert "timestamp" in data
    assert "version" in data
    assert data["version"] == "0.1.0"  # デフォルトバージョン

@pytest.mark.asyncio
async def test_health_check_timestamp_format():
    """timestampがISO 8601形式のUTC時刻であることを確認"""
    from datetime import datetime

    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.get("/api/v1/health")

    data = response.json()

    # ISO 8601形式のパース確認
    timestamp = datetime.fromisoformat(data["timestamp"].replace("Z", "+00:00"))
    assert timestamp is not None
```

#### フロントエンド

**ファイル**: `frontend/src/components/__tests__/tableau-dashboard.test.tsx`
```typescript
import { render, screen } from '@testing-library/react'
import { TableauDashboard } from '../tableau-dashboard'

describe('TableauDashboard', () => {
  it('正常にレンダリングされる', () => {
    const dashboardUrl = 'https://public.tableau.com/views/test/dashboard'

    render(<TableauDashboard dashboardUrl={dashboardUrl} />)

    // 読み込み中テキストが表示される
    expect(screen.getByText('読み込み中...')).toBeInTheDocument()
  })

  it('エラー時にフォールバックUIが表示される', () => {
    const dashboardUrl = 'https://public.tableau.com/views/test/dashboard'

    const { container } = render(<TableauDashboard dashboardUrl={dashboardUrl} />)

    // tableau-viz要素が存在することを確認
    const tableauViz = container.querySelector('tableau-viz')
    expect(tableauViz).toBeInTheDocument()
  })
})
```

### 統合テスト

**ファイル**: `frontend/src/lib/__tests__/api-client.test.ts`
```typescript
import { apiClient } from '../api-client'

// モックfetch
global.fetch = jest.fn()

describe('ApiClient', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('healthCheckが正常なレスポンスを返す', async () => {
    const mockResponse = {
      status: 'healthy',
      timestamp: '2024-12-13T12:34:56.789Z',
      version: '0.1.0',
    }

    ;(global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    })

    const result = await apiClient.healthCheck()

    expect(result).toEqual(mockResponse)
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:8000/api/v1/health',
      expect.objectContaining({
        method: 'GET',
      })
    )
  })
})
```

### E2Eテスト（最小検証）

**ファイル**: `frontend/tests/e2e/tableau-dashboard.spec.ts`
```typescript
import { test, expect } from '@playwright/test'

test('Tableauダッシュボードが表示される', async ({ page }) => {
  await page.goto('http://localhost:3000')

  // tableau-viz要素の存在確認
  const tableauViz = page.locator('tableau-viz')
  await expect(tableauViz).toBeVisible({ timeout: 10000 })

  // srcが正しく設定されているか確認
  const src = await tableauViz.getAttribute('src')
  expect(src).toContain('https://public.tableau.com/views/')
})
```

---

## リスク評価

### 技術的リスク

| リスク | 影響度 | 確率 | 緩和策 |
|------|--------|------|------------|
| Tableau Embedding API v3の読み込み失敗 | 高 | 低 | エラーハンドリングとフォールバックUI実装、CDN障害時の代替URL検討 |
| 依存関係のバージョン競合 | 中 | 中 | package.json/requirements.txtで厳密にバージョン固定、定期的な依存関係更新 |
| ブラウザ互換性問題 | 中 | 低 | モダンブラウザのみサポート、Tableau API要件に準拠 |
| 開発環境のセットアップ失敗 | 中 | 中 | 詳細なREADME、トラブルシューティングガイド作成 |

### スケジュールリスク

| リスク | 影響度 | 確率 | 緩和策 |
|------|--------|------|------------|
| Next.js/FastAPIの学習曲線 | 低 | 中 | ミニマル構成で複雑性を抑制、公式ドキュメント参照 |
| Tableau API統合の複雑さ | 中 | 低 | 公式ドキュメントとサンプルコード活用 |
| CI/CD設定の遅延 | 低 | 低 | 既存GitHub Actions設定を活用 |

### リソースリスク

| リスク | 影響度 | 確率 | 緩和策 |
|------|--------|------|------------|
| 開発環境の差異（macOS/Linux/Windows） | 中 | 中 | macOS/Linux正式サポート、Windows非推奨を明記 |

---

## デプロイ戦略

### 初期開発段階のデプロイ不要

この段階では本番環境へのデプロイは実施しません。以下の環境で開発を進めます：

- **ローカル開発環境**: macOS/Linux
- **フロントエンド**: `http://localhost:3000`
- **バックエンド**: `http://localhost:8000`

### 後続フェーズのデプロイ計画

本番デプロイは後続フェーズで以下を検討：
- **Azure App Service**: フロントエンド・バックエンド両方
- **Azure Container Apps**: コンテナベースデプロイ
- **環境変数管理**: Azure Key Vault

---

## 成功指標

### 技術指標
- **コードカバレッジ**: バックエンド≥100%（ヘルスチェックAPI）、フロントエンド≥70%
- **ビルド時間**:
  - フロントエンド: npm install 1分以内、npm run build 30秒以内
  - バックエンド: pip install 30秒以内
- **起動時間**:
  - フロントエンド: 10秒以内
  - バックエンド: 5秒以内
- **CI/CD実行時間**: GitHub Actionsジョブ2-3分以内

### プロダクト指標
- **新規開発者オンボーディング**: 30分以内に環境構築完了
- **コード品質**: すべてのリント・フォーマットチェック合格
- **ドキュメント完全性**: README記載手順で100%環境構築可能

---

## 参考資料

- **仕様書**: [spec.md](./spec.md)
- **Tableau Embedding API v3**: https://help.tableau.com/current/api/embedding_api/en-us/index.html
- **Next.js 15 Documentation**: https://nextjs.org/docs
- **FastAPI Documentation**: https://fastapi.tiangolo.com/
- **shadcn/ui**: https://ui.shadcn.com/
- **GitHub Actions**: https://docs.github.com/en/actions

---

**承認**

- [ ] 技術設計がレビューされ承認された
- [ ] セキュリティレビュー完了（CORS設定、環境変数管理）
- [ ] パフォーマンス考慮事項が検証された
- [ ] タスク分解の準備完了
