# 実装計画: ［機能名］

**ステータス**: ドラフト | レビュー | 承認済み | 進行中 | 完了
**作成日**: YYYY-MM-DD
**最終更新日**: YYYY-MM-DD
**仕様書**: ［spec.mdへのリンク］
**担当者**: ［チーム/担当者名］

---

## アーキテクチャ概要

### 高レベル設計
［全体的なアーキテクチャと、この機能がシステムにどのように適合するかを説明］

```
┌─────────────────┐
│   フロントエンド  │
│   (Next.js)     │
└────────┬────────┘
         │ HTTP/REST
         ▼
┌─────────────────┐
│  バックエンドAPI │
│   (FastAPI)     │
└────────┬────────┘
         │ SQLAlchemy
         ▼
┌─────────────────┐
│  データベース    │
│   (MySQL)       │
└─────────────────┘
```

### コンポーネント図
［詳細なコンポーネント関係］

### データフロー
1. ［ステップ1: ユーザーアクションがリクエストをトリガー］
2. ［ステップ2: フロントエンドが検証してAPIリクエストを送信］
3. ［ステップ3: バックエンドがリクエストを処理］
4. ［ステップ4: データベース操作］
5. ［ステップ5: フロントエンドにレスポンスを返却］
6. ［ステップ6: UIを更新］

---

## 実装フェーズ

### フェーズ1: 基盤（スプリント1）
**目標**: ［このフェーズで達成すること］
**期間**: ［推定時間］

**成果物**:
- [ ] データベーススキーマ変更
- [ ] バックエンドモデルとスキーマ
- [ ] コアサービス層実装

**成功基準**:
- すべてのデータベースマイグレーションが正常に実行される
- コアサービスのユニットテストが合格（≥80%カバレッジ）
- 既存APIへの破壊的変更がない

### フェーズ2: API層（スプリント2）
**目標**: ［このフェーズで達成すること］
**期間**: ［推定時間］

**成果物**:
- [ ] REST APIエンドポイント
- [ ] リクエスト/レスポンスバリデーション
- [ ] エラーハンドリング
- [ ] APIドキュメント

**成功基準**:
- すべてのエンドポイントが正しいレスポンスを返す
- 統合テストが合格
- OpenAPIドキュメントが生成される
- Postmanコレクションが作成される

### フェーズ3: フロントエンド統合（スプリント3）
**目標**: ［このフェーズで達成すること］
**期間**: ［推定時間］

**成果物**:
- [ ] UIコンポーネント
- [ ] APIクライアント統合
- [ ] 状態管理
- [ ] エラーハンドリングとローディング状態

**成功基準**:
- UIがデザイン仕様に一致
- すべてのユーザーストーリーが満たされる
- E2Eテストが合格
- アクセシビリティ要件が満たされる

### フェーズ4: テストと改善（スプリント4）
**目標**: ［このフェーズで達成すること］
**期間**: ［推定時間］

**成果物**:
- [ ] パフォーマンス最適化
- [ ] セキュリティ強化
- [ ] バグ修正
- [ ] ドキュメント更新

**成功基準**:
- パフォーマンスベンチマークを達成
- セキュリティレビューに合格
- すべての受け入れ基準が検証される
- 本番デプロイ準備完了

---

## 技術設計

### バックエンド実装

#### データベーススキーマ

**新規テーブル**:
```sql
CREATE TABLE table_name (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

**マイグレーション戦略**:
```bash
# マイグレーション作成
alembic revision --autogenerate -m "Add table_name table"

# マイグレーションファイルをレビュー
# データ保持のために必要に応じて編集

# マイグレーション適用
alembic upgrade head
```

#### SQLAlchemyモデル

**ファイル**: `backend/app/models/model_name.py`
```python
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from app.core.database import Base
from datetime import datetime

class ModelName(Base):
    __tablename__ = "table_name"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # リレーションシップ
    user = relationship("User", back_populates="model_name_items")
```

#### Pydanticスキーマ

**ファイル**: `backend/app/schemas/schema_name.py`
```python
from pydantic import BaseModel, Field
from datetime import datetime

class SchemaBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)

class SchemaCreate(SchemaBase):
    pass

class SchemaUpdate(SchemaBase):
    pass

class SchemaInDB(SchemaBase):
    id: int
    user_id: int
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
```

#### サービス層

**ファイル**: `backend/app/services/service_name.py`
```python
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.models.model_name import ModelName
from app.schemas.schema_name import SchemaCreate, SchemaUpdate

class ServiceName:
    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_by_id(self, item_id: int) -> ModelName | None:
        result = await self.db.execute(
            select(ModelName).where(ModelName.id == item_id)
        )
        return result.scalar_one_or_none()

    async def create(self, user_id: int, data: SchemaCreate) -> ModelName:
        item = ModelName(**data.model_dump(), user_id=user_id)
        self.db.add(item)
        await self.db.commit()
        await self.db.refresh(item)
        return item

    async def update(self, item_id: int, data: SchemaUpdate) -> ModelName | None:
        item = await self.get_by_id(item_id)
        if not item:
            return None

        for key, value in data.model_dump(exclude_unset=True).items():
            setattr(item, key, value)

        await self.db.commit()
        await self.db.refresh(item)
        return item

    async def delete(self, item_id: int) -> bool:
        item = await self.get_by_id(item_id)
        if not item:
            return False

        await self.db.delete(item)
        await self.db.commit()
        return True
```

#### APIエンドポイント

**ファイル**: `backend/app/api/v1/endpoints/endpoint_name.py`
```python
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.api.dependencies import get_db, get_current_user
from app.services.service_name import ServiceName
from app.schemas.schema_name import SchemaCreate, SchemaUpdate, SchemaInDB
from app.models.user import User

router = APIRouter()

@router.get("/{item_id}", response_model=SchemaInDB)
async def get_item(
    item_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = ServiceName(db)
    item = await service.get_by_id(item_id)

    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    # 認可チェック
    if item.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized")

    return item

@router.post("/", response_model=SchemaInDB, status_code=status.HTTP_201_CREATED)
async def create_item(
    data: SchemaCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    service = ServiceName(db)
    return await service.create(current_user.id, data)
```

### フロントエンド実装

#### 型定義

**ファイル**: `frontend/src/types/type-name.ts`
```typescript
export interface TypeName {
  id: number
  userId: number
  name: string
  createdAt: string
  updatedAt: string
}

export interface TypeNameCreate {
  name: string
}

export interface TypeNameUpdate {
  name: string
}
```

#### APIクライアント

**ファイル**: `frontend/src/lib/api/api-name.ts`
```typescript
import { apiClient } from '@/lib/api-client'
import type { TypeName, TypeNameCreate, TypeNameUpdate } from '@/types/type-name'

export const apiName = {
  getById: async (id: number): Promise<TypeName> => {
    return apiClient.get<TypeName>(`/api/v1/resource/${id}`)
  },

  create: async (data: TypeNameCreate): Promise<TypeName> => {
    return apiClient.post<TypeName>('/api/v1/resource', data)
  },

  update: async (id: number, data: TypeNameUpdate): Promise<TypeName> => {
    return apiClient.put<TypeName>(`/api/v1/resource/${id}`, data)
  },

  delete: async (id: number): Promise<void> => {
    return apiClient.delete(`/api/v1/resource/${id}`)
  },
}
```

#### Reactコンポーネント

**ファイル**: `frontend/src/components/features/component-name.tsx`
```typescript
'use client'

import { useState, useEffect } from 'react'
import { apiName } from '@/lib/api/api-name'
import type { TypeName } from '@/types/type-name'

export function ComponentName({ id }: { id: number }) {
  const [data, setData] = useState<TypeName | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await apiName.getById(id)
        setData(result)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  if (loading) return <div>読み込み中...</div>
  if (error) return <div>エラー: {error}</div>
  if (!data) return <div>データが見つかりません</div>

  return (
    <div>
      <h2>{data.name}</h2>
      {/* コンポーネントUI */}
    </div>
  )
}
```

---

## テスト戦略

### ユニットテスト

**バックエンド** (`backend/tests/services/test_service_name.py`):
```python
import pytest
from app.services.service_name import ServiceName
from app.schemas.schema_name import SchemaCreate

@pytest.mark.asyncio
async def test_create_item(async_db_session, test_user):
    service = ServiceName(async_db_session)
    data = SchemaCreate(name="テストアイテム")

    item = await service.create(test_user.id, data)

    assert item.id is not None
    assert item.name == "テストアイテム"
    assert item.user_id == test_user.id
```

**フロントエンド** (`frontend/src/components/__tests__/component-name.test.tsx`):
```typescript
import { render, screen, waitFor } from '@testing-library/react'
import { ComponentName } from '../component-name'
import { apiName } from '@/lib/api/api-name'

jest.mock('@/lib/api/api-name')

describe('ComponentName', () => {
  it('データを正常にレンダリングする', async () => {
    const mockData = { id: 1, name: 'テスト', userId: 1, createdAt: '', updatedAt: '' }
    ;(apiName.getById as jest.Mock).mockResolvedValue(mockData)

    render(<ComponentName id={1} />)

    await waitFor(() => {
      expect(screen.getByText('テスト')).toBeInTheDocument()
    })
  })
})
```

### 統合テスト

**APIテスト** (`backend/tests/api/test_endpoint_name.py`):
```python
import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_create_item_endpoint(async_client: AsyncClient, auth_headers):
    response = await async_client.post(
        "/api/v1/resource/",
        json={"name": "テストアイテム"},
        headers=auth_headers
    )

    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "テストアイテム"
```

### E2Eテスト

**Playwright** (`frontend/tests/e2e/feature-name.spec.ts`):
```typescript
import { test, expect } from '@playwright/test'

test('ユーザーはアイテムを作成して表示できる', async ({ page }) => {
  await page.goto('/login')
  // ログインフロー

  await page.goto('/items')
  await page.click('button:has-text("アイテムを作成")')

  await page.fill('input[name="name"]', 'テストアイテム')
  await page.click('button:has-text("保存")')

  await expect(page.locator('text=テストアイテム')).toBeVisible()
})
```

---

## リスク評価

### 技術的リスク

| リスク | 影響度 | 確率 | 緩和策 |
|------|--------|-------------|------------|
| 本番環境でのデータベースマイグレーション失敗 | 高 | 低 | ステージング環境でマイグレーションをテスト、ロールバック計画を実装 |
| 大規模データセットでのパフォーマンス低下 | 中 | 中 | ページネーション実装、データベースインデックス、クエリ最適化 |
| 既存APIへの破壊的変更 | 高 | 低 | APIバージョニング維持、非推奨通知 |

### スケジュールリスク

| リスク | 影響度 | 確率 | 緩和策 |
|------|--------|-------------|------------|
| サードパーティ依存関係の遅延 | 中 | 低 | 代替ソリューションの特定、スケジュールにバッファー時間を確保 |
| ステークホルダーからのスコープ拡大 | 高 | 中 | 明確な仕様承認、変更リクエストプロセス |

### リソースリスク

| リスク | 影響度 | 確率 | 緩和策 |
|------|--------|-------------|------------|
| 主要開発者の不在 | 高 | 低 | ナレッジ共有、ドキュメント化、ペアプログラミング |

---

## デプロイ戦略

### デプロイチェックリスト
- [ ] ステージング環境でデータベースマイグレーションをテスト
- [ ] 環境変数を設定
- [ ] 機能フラグを適切に有効化/無効化
- [ ] モニタリングとアラートを設定
- [ ] ロールバック計画を文書化
- [ ] デプロイウィンドウをステークホルダーに通知

### ロールバック計画
1. データベースマイグレーションを戻す: `alembic downgrade -1`
2. アプリケーションの前バージョンを再デプロイ
3. システム機能を検証
4. ロールバックをステークホルダーに通知

---

## 成功指標

### 技術指標
- **コードカバレッジ**: バックエンド≥80%、フロントエンド≥70%
- **パフォーマンス**: APIレスポンスタイム < 500ms（95パーセンタイル）
- **エラー率**: リクエストの < 1%
- **ビルド時間**: 完全なCI/CDパイプライン < 10分

### プロダクト指標
- **ユーザー採用**: ［目標使用指標］
- **ユーザー満足度**: ［フィードバック収集方法］
- **ビジネスインパクト**: ［収益、コスト削減、効率向上］

---

## 参考資料

- **仕様書**: ［spec.mdへのリンク］
- **デザインモックアップ**: ［Figma/デザインへのリンク］
- **APIドキュメント**: ［OpenAPIドキュメントへのリンク］
- **関連PR**: ［関連プルリクエストへのリンク］

---

**承認**

- [ ] 技術設計がレビューされ承認された
- [ ] セキュリティレビュー完了（必要な場合）
- [ ] パフォーマンス考慮事項が検証された
- [ ] タスク分解の準備完了
