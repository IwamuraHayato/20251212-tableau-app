# タスク分解: プロジェクト立ち上げ（ミニマル版）

**ステータス**: ドラフト
**作成日**: 2024-12-13
**最終更新日**: 2024-12-13
**仕様書**: [spec.md](./spec.md)
**実装計画**: [plan.md](./plan.md)
**スプリント**: Sprint 1-3

---

## タスクサマリー

**総タスク数**: 28
**完了**: 0 / 28
**進行中**: 0
**ブロック中**: 0

**推定工数**: 45-50時間（5-7営業日）
**実績工数**: 0時間

---

## クリティカルパス

🔴マークのタスクはクリティカルパス上にあり、順番に完了する必要があります。

```
🔴 1.1 → 🔴 1.2 → 🔴 2.1 → 🔴 2.2 → 🔴 3.1 → 🔴 5.1 → ✅ リリース
```

---

## フェーズ1: 基盤構築（スプリント1）

### タスク1.1: Next.jsプロジェクト初期化 🔴
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: なし

**説明**:
Next.js 15プロジェクトをTypeScript、Tailwind CSS、App Routerで初期化する。

**受け入れ基準**:
- [ ] `create-next-app`でプロジェクト作成（TypeScript, Tailwind CSS, App Router選択）
- [ ] `npm run dev`でhttp://localhost:3000が起動する
- [ ] TypeScript strict modeを有効化（tsconfig.json）
- [ ] 不要なデフォルトファイルを削除（app/page.tsxを最小構成に）

**実装コマンド**:
```bash
cd /Users/iwamurahayato/myproject/0-tech-swat/20251212-tableau-app
npx create-next-app@latest frontend --typescript --tailwind --app --no-src-dir
cd frontend
npm run dev  # 動作確認
```

**作成/変更するファイル**:
- `frontend/package.json`
- `frontend/tsconfig.json`
- `frontend/tailwind.config.ts`
- `frontend/app/layout.tsx`
- `frontend/app/page.tsx`

---

### タスク1.2: ESLint + Prettier設定
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク1.1（完了）

**説明**:
フロントエンドのコード品質ツール（ESLint、Prettier）を設定する。

**受け入れ基準**:
- [ ] Prettierをインストール（`npm install --save-dev prettier`）
- [ ] `.prettierrc`設定ファイル作成
- [ ] `package.json`に`format`、`format:check`スクリプト追加
- [ ] `npm run lint`、`npm run format`が実行できる

**実装コマンド**:
```bash
cd frontend
npm install --save-dev prettier
```

**作成/変更するファイル**:
- `frontend/.prettierrc`
- `frontend/package.json`（scriptsセクション更新）

---

### タスク1.3: shadcn/uiセットアップ
**ステータス**: ⏳ 未着手
**優先度**: 中
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク1.1（完了）

**説明**:
shadcn/uiコンポーネントライブラリをセットアップする。

**受け入れ基準**:
- [ ] shadcn/ui CLIで初期化（`npx shadcn-ui@latest init`）
- [ ] 基本コンポーネント（Button、Card）をインストール
- [ ] `components/ui/`ディレクトリに配置される

**実装コマンド**:
```bash
cd frontend
npx shadcn-ui@latest init
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
```

**作成/変更するファイル**:
- `frontend/components/ui/button.tsx`
- `frontend/components/ui/card.tsx`
- `frontend/components.json`

---

### タスク1.4: FastAPIプロジェクト作成 🔴
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: なし

**説明**:
FastAPIバックエンドプロジェクトの最小構成を作成する。

**受け入れ基準**:
- [ ] `backend/`ディレクトリ構造作成
- [ ] `requirements.txt`と`requirements-dev.txt`作成
- [ ] `app/main.py`にFastAPIアプリケーション作成
- [ ] `uvicorn app.main:app --reload`でhttp://localhost:8000/docsが起動

**ディレクトリ構造**:
```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py
│   ├── api/
│   │   └── v1/
│   │       └── endpoints/
│   └── schemas/
├── tests/
├── requirements.txt
└── requirements-dev.txt
```

**作成/変更するファイル**:
- `backend/app/main.py`
- `backend/requirements.txt`
- `backend/requirements-dev.txt`

---

### タスク1.5: Ruff + MyPy設定
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク1.4（完了）

**説明**:
バックエンドのリント・フォーマット・型チェックツールを設定する。

**受け入れ基準**:
- [ ] `requirements-dev.txt`にruff、mypyを追加
- [ ] `pyproject.toml`または`.ruff.toml`設定ファイル作成
- [ ] `mypy.ini`設定ファイル作成
- [ ] `ruff check app/`、`ruff format app/`、`mypy .`が実行できる

**実装コマンド**:
```bash
cd backend
pip install -r requirements-dev.txt
ruff check app/
ruff format app/
mypy .
```

**作成/変更するファイル**:
- `backend/pyproject.toml`
- `backend/mypy.ini`
- `backend/requirements-dev.txt`

---

### タスク1.6: 環境変数設定
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: タスク1.1、タスク1.4（完了）

**説明**:
フロントエンド・バックエンドの環境変数ファイルを作成する。

**受け入れ基準**:
- [ ] `frontend/.env.example`作成
- [ ] `frontend/.env.local`作成（gitignore対象）
- [ ] `backend/.env.example`作成
- [ ] `.gitignore`に`.env`、`.env.local`、`.env.*.local`を追加

**作成/変更するファイル**:
- `frontend/.env.example`
- `frontend/.env.local`
- `backend/.env.example`
- `.gitignore`

---

## フェーズ2: Tableau統合（スプリント2）

### タスク2.1: Tableau APIスクリプト読み込み 🔴
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: タスク1.1（完了）

**説明**:
app/layout.tsxにTableau Embedding API v3スクリプトを追加する。

**受け入れ基準**:
- [ ] `app/layout.tsx`の`<head>`にTableau APIスクリプト追加
- [ ] `type="module"`属性を設定
- [ ] `async`属性を設定

**コードスニペット**:
```tsx
<script
  type="module"
  src="https://public.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js"
  async
/>
```

**作成/変更するファイル**:
- `frontend/app/layout.tsx`

---

### タスク2.2: Tableau TypeScript型定義 🔴
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: タスク2.1（完了）

**説明**:
`<tableau-viz>`カスタム要素のTypeScript型定義を作成する。

**受け入れ基準**:
- [ ] `types/tableau.d.ts`ファイル作成
- [ ] `tableau-viz`のIntrinsicElements型定義
- [ ] `onError`、`onLoad`イベントハンドラー型を含む

**作成/変更するファイル**:
- `frontend/types/tableau.d.ts`

---

### タスク2.3: TableauDashboardコンポーネント実装
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 2時間
**担当者**: 開発チーム
**依存関係**: タスク2.2（完了）

**説明**:
`<tableau-viz>`を使用したTableauダッシュボードコンポーネントを実装する。

**受け入れ基準**:
- [ ] `components/tableau-dashboard.tsx`作成（Client Component）
- [ ] エラーハンドリング実装（エラーメッセージ + 再読込ボタン）
- [ ] ローディング状態表示
- [ ] レスポンシブデザイン（`w-full h-screen`）

**作成/変更するファイル**:
- `frontend/components/tableau-dashboard.tsx`

---

### タスク2.4: ホームページにTableauダッシュボード表示
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: タスク2.3（完了）

**説明**:
app/page.tsxでTableauダッシュボードコンポーネントを表示する。

**受け入れ基準**:
- [ ] `app/page.tsx`を更新
- [ ] `NEXT_PUBLIC_TABLEAU_DASHBOARD_URL`環境変数から読み込み
- [ ] デフォルト値: World Indicators dashboard
- [ ] ブラウザでダッシュボードが表示される

**作成/変更するファイル**:
- `frontend/app/page.tsx`
- `frontend/.env.local`

---

## フェーズ3: バックエンドAPI実装（スプリント2）

### タスク3.1: ヘルスチェックPydanticスキーマ 🔴
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: タスク1.4（完了）

**説明**:
ヘルスチェックAPIのPydanticスキーマを作成する。

**受け入れ基準**:
- [ ] `app/schemas/health.py`作成
- [ ] `HealthResponse`スキーマ定義（status、timestamp、version）
- [ ] フィールドにField descriptionを追加
- [ ] json_schema_extraで例示値を追加

**作成/変更するファイル**:
- `backend/app/schemas/health.py`

---

### タスク3.2: ヘルスチェックエンドポイント実装
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク3.1（完了）

**説明**:
`GET /api/v1/health`エンドポイントを実装する。

**受け入れ基準**:
- [ ] `app/api/v1/endpoints/health.py`作成
- [ ] 動的timestamp生成（ISO 8601 UTC形式）
- [ ] 環境変数`APP_VERSION`からバージョン取得（デフォルト0.1.0）
- [ ] `/api/v1/health`にアクセスして200 OKレスポンス確認

**作成/変更するファイル**:
- `backend/app/api/v1/endpoints/health.py`

---

### タスク3.3: FastAPI CORS設定
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: タスク1.4（完了）

**説明**:
FastAPIにCORSミドルウェアを追加し、http://localhost:3000を許可する。

**受け入れ基準**:
- [ ] `app/main.py`にCORSMiddleware追加
- [ ] `allow_origins=["http://localhost:3000"]`設定
- [ ] OPTIONS、HEADメソッドを許可
- [ ] フロントエンドから疎通確認

**作成/変更するファイル**:
- `backend/app/main.py`

---

### タスク3.4: ルーター登録
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: タスク3.2、タスク3.3（完了）

**説明**:
FastAPIメインアプリケーションにヘルスチェックルーターを登録する。

**受け入れ基準**:
- [ ] `app/main.py`でhealth.routerをinclude_router
- [ ] `prefix="/api/v1"`、`tags=["health"]`設定
- [ ] Swagger UIで`/api/v1/health`エンドポイント確認

**作成/変更するファイル**:
- `backend/app/main.py`

---

### タスク3.5: フロントエンドAPIクライアント
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク3.4（完了）

**説明**:
フロントエンドからバックエンドAPIを呼び出すクライアントを実装する。

**受け入れ基準**:
- [ ] `lib/api-client.ts`作成
- [ ] `ApiClient`クラス実装（get、post、put、delete）
- [ ] `healthCheck()`メソッド実装
- [ ] エラーハンドリング（APIError）

**作成/変更するファイル**:
- `frontend/lib/api-client.ts`
- `frontend/types/api.ts`（HealthResponse型定義）

---

### タスク3.6: UI疎通確認ボタン
**ステータス**: ⏳ 未着手
**優先度**: 中
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク3.5（完了）

**説明**:
ホームページにAPI疎通確認ボタンを追加する。

**受け入れ基準**:
- [ ] `app/page.tsx`にButtonコンポーネント追加
- [ ] クリック時に`apiClient.healthCheck()`呼び出し
- [ ] レスポンスを画面に表示（status: ●健全）
- [ ] エラー時はエラーメッセージ表示

**作成/変更するファイル**:
- `frontend/app/page.tsx`

---

## フェーズ4: テストとCI/CD（スプリント3）

### タスク4.1: フロントエンドテスト環境セットアップ
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク1.1（完了）

**説明**:
Jest + React Testing Libraryのテスト環境を構築する。

**受け入れ基準**:
- [ ] Jest、@testing-library/reactをインストール
- [ ] `jest.config.js`設定ファイル作成
- [ ] `package.json`に`test`、`test:watch`、`test:coverage`スクリプト追加
- [ ] `npm run test`が実行できる

**実装コマンド**:
```bash
cd frontend
npm install --save-dev jest @testing-library/react @testing-library/jest-dom jest-environment-jsdom
```

**作成/変更するファイル**:
- `frontend/jest.config.js`
- `frontend/package.json`

---

### タスク4.2: TableauDashboardコンポーネントテスト
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 2時間
**担当者**: 開発チーム
**依存関係**: タスク4.1、タスク2.3（完了）

**説明**:
TableauDashboardコンポーネントのユニットテストを作成する。

**受け入れ基準**:
- [ ] `components/__tests__/tableau-dashboard.test.tsx`作成
- [ ] レンダリングテスト
- [ ] エラー時のフォールバックUI表示テスト
- [ ] テストカバレッジ≥70%

**作成/変更するファイル**:
- `frontend/components/__tests__/tableau-dashboard.test.tsx`

---

### タスク4.3: バックエンドテスト環境セットアップ
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク1.4（完了）

**説明**:
pytestテスト環境を構築する。

**受け入れ基準**:
- [ ] `requirements-dev.txt`にpytest、pytest-asyncio、pytest-covを追加
- [ ] `pytest.ini`設定ファイル作成
- [ ] `tests/__init__.py`作成
- [ ] `pytest`コマンドが実行できる

**実装コマンド**:
```bash
cd backend
pip install -r requirements-dev.txt
pytest
```

**作成/変更するファイル**:
- `backend/pytest.ini`
- `backend/tests/__init__.py`

---

### タスク4.4: ヘルスチェックAPIテスト
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 2時間
**担当者**: 開発チーム
**依存関係**: タスク4.3、タスク3.2（完了）

**説明**:
ヘルスチェックエンドポイントのユニットテストを作成する。

**受け入れ基準**:
- [ ] `tests/api/test_health.py`作成
- [ ] 200 OKレスポンステスト
- [ ] レスポンススキーマ検証テスト
- [ ] timestamp ISO 8601形式テスト
- [ ] テストカバレッジ100%

**作成/変更するファイル**:
- `backend/tests/api/test_health.py`

---

### タスク4.5: E2E最小検証（Playwright）
**ステータス**: ⏳ 未着手
**優先度**: 中
**工数**: 2時間
**担当者**: 開発チーム
**依存関係**: タスク2.4（完了）

**説明**:
Playwrightで`<tableau-viz>`要素の存在確認E2Eテストを作成する。

**受け入れ基準**:
- [ ] Playwrightをインストール（`npm install --save-dev @playwright/test`）
- [ ] `tests/e2e/tableau-dashboard.spec.ts`作成
- [ ] `<tableau-viz>`要素の存在確認
- [ ] src属性がTableau URLであることを確認

**実装コマンド**:
```bash
cd frontend
npm install --save-dev @playwright/test
npx playwright install
```

**作成/変更するファイル**:
- `frontend/tests/e2e/tableau-dashboard.spec.ts`
- `frontend/playwright.config.ts`

---

### タスク4.6: GitHub Actions検証
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: タスク4.2、タスク4.4（完了）

**説明**:
既存のGitHub Actions（pr-checks.yml）が正常に動作することを確認する。

**受け入れ基準**:
- [ ] `.github/workflows/pr-checks.yml`の内容確認
- [ ] フロントエンドジョブ: lint、format:check、type-check、test実行
- [ ] バックエンドジョブ: ruff check、ruff format --check、mypy、pytest実行
- [ ] テストPR作成してCI成功確認

**検証方法**:
- 小さな変更でPR作成
- GitHub ActionsでCIが自動実行されることを確認

---

### タスク4.7: バージョン固定
**ステータス**: ⏳ 未着手
**優先度**: 高
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: すべての実装タスク完了

**説明**:
package.json/requirements.txtで依存関係バージョンを固定する。

**受け入れ基準**:
- [ ] `frontend/package.json`で全依存関係バージョン固定（`^`や`~`を削除）
- [ ] `backend/requirements.txt`で全依存関係バージョン固定（`==`使用）
- [ ] `npm ci`と`pip install -r requirements.txt`で再現可能なビルド確認

**作成/変更するファイル**:
- `frontend/package.json`
- `backend/requirements.txt`

---

## フェーズ5: ドキュメントと最終検証（スプリント3）

### タスク5.1: README更新 🔴
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 2時間
**担当者**: 開発チーム
**依存関係**: すべての実装タスク完了

**説明**:
READMEに環境構築手順と開発コマンドを記載する。

**受け入れ基準**:
- [ ] プロジェクト概要セクション
- [ ] 前提条件セクション（Node.js 20+、Python 3.12+）
- [ ] 環境構築手順（clone → npm install → pip install → 環境変数設定 → 起動）
- [ ] 開発コマンド（dev、lint、format、test）
- [ ] トラブルシューティングセクション

**作成/変更するファイル**:
- `README.md`

---

### タスク5.2: VS Code推奨設定
**ステータス**: ⏳ 未着手
**優先度**: 中
**工数**: 0.5時間
**担当者**: 開発チーム
**依存関係**: タスク1.2、タスク1.5（完了）

**説明**:
VS Code推奨設定ファイルを作成する。

**受け入れ基準**:
- [ ] `.vscode/settings.json`作成
- [ ] Prettier拡張機能を推奨
- [ ] ESLint拡張機能を推奨
- [ ] Python拡張機能を推奨
- [ ] 保存時フォーマット有効化

**作成/変更するファイル**:
- `.vscode/settings.json`
- `.vscode/extensions.json`

---

### タスク5.3: 環境構築手順検証
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 1時間
**担当者**: 新規開発者（または別メンバー）
**依存関係**: タスク5.1（完了）

**説明**:
READMEに従って新規環境構築を実施し、30分以内に完了することを確認する。

**受け入れ基準**:
- [ ] クリーンな環境（新しいマシンまたはDockerコンテナ）で検証
- [ ] READMEの手順のみで環境構築完了
- [ ] フロントエンド起動成功（http://localhost:3000）
- [ ] バックエンド起動成功（http://localhost:8000/docs）
- [ ] Tableauダッシュボード表示確認
- [ ] 所要時間≤30分

**検証方法**:
- タイマーで計測
- 手順でつまずいた箇所を記録してREADME改善

---

### タスク5.4: 全成功基準の最終チェック
**ステータス**: ⏳ 未着手
**優先度**: 重要
**工数**: 1時間
**担当者**: 開発チーム
**依存関係**: すべてのタスク完了

**説明**:
仕様書（spec.md）の成功基準をすべて満たしていることを確認する。

**受け入れ基準**:
- [ ] `npm run dev`でフロントエンドが起動する
- [ ] Tableau Embedding API v3でダッシュボードが表示される
- [ ] 読み込み失敗時にエラーメッセージと再読込ボタンが表示される
- [ ] `python -m uvicorn app.main:app --reload`でバックエンドAPIが起動する
- [ ] フロントエンドからバックエンドのヘルスチェックAPIが呼び出せる
- [ ] GitHub Actionsでリント・テストが自動実行される
- [ ] フロントエンド・バックエンド両方に最低1つのテストが存在する
- [ ] 新規開発者が30分以内に環境構築を完了できる

**チェックリスト**:
- [ ] spec.mdの成功基準すべてにチェックマーク
- [ ] plan.mdの成功基準すべてにチェックマーク

---

## タスク依存関係グラフ

```
基盤構築（並行実行可能）:
├─ フロントエンド: タスク1.1 → タスク1.2 → タスク1.3
│                              → タスク1.6
└─ バックエンド:   タスク1.4 → タスク1.5 → タスク1.6

Tableau統合（順次実行）:
タスク1.1 → タスク2.1 → タスク2.2 → タスク2.3 → タスク2.4

バックエンドAPI（順次実行）:
タスク1.4 → タスク3.1 → タスク3.2 → タスク3.3 → タスク3.4 → タスク3.5 → タスク3.6

テスト（並行実行可能）:
├─ フロントエンド: タスク4.1 → タスク4.2 → タスク4.5
└─ バックエンド:   タスク4.3 → タスク4.4

CI/CD検証: タスク4.2 + タスク4.4 → タスク4.6 → タスク4.7

ドキュメント:
すべてのタスク → タスク5.1 → タスク5.2 → タスク5.3 → タスク5.4
```

---

## リスク緩和タスク

### ブロック中のタスク
［現在なし］

### 高リスクタスク
- **タスク2.3（TableauDashboardコンポーネント）**: Tableau APIのエラーハンドリングが複雑。公式ドキュメント参照し、十分なテスト実施。
- **タスク3.3（CORS設定）**: フロントエンド・バックエンド疎通でCORSエラーが発生しやすい。設定を慎重に確認。
- **タスク5.3（環境構築手順検証）**: 新規開発者による実測で30分超過リスク。README改善で対応。

---

## 進捗追跡

### 日次スタンドアップ更新

**2024-12-13（初日）**:
- タスク1.1-1.6（基盤構築）開始予定
- 目標: フロントエンド・バックエンドの基本構造完成

### 完了タスクログ

| タスク | 完了日 | 実績工数 | メモ |
|------|--------|----------|------|
| - | - | - | - |

---

## 参考資料

- **仕様書**: [spec.md](./spec.md)
- **実装計画**: [plan.md](./plan.md)
- **Tableau Embedding API v3**: https://help.tableau.com/current/api/embedding_api/en-us/index.html
- **Next.js Documentation**: https://nextjs.org/docs
- **FastAPI Documentation**: https://fastapi.tiangolo.com/

---

**承認**

- [ ] チームによるタスク分解レビュー完了
- [ ] 工数見積もり検証済み（総45-50時間、5-7営業日）
- [ ] 依存関係確認済み
- [ ] 実装開始準備完了
