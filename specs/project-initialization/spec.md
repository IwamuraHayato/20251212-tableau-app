# 機能仕様: プロジェクト立ち上げ（ミニマル版）

**ステータス**: ドラフト
**作成日**: 2024-12-13
**最終更新日**: 2024-12-13
**担当者**: 開発チーム
**関連Issue**: N/A

---

## 概要

### 問題提起
Tableauダッシュボードのモック/プロトタイプアプリケーションを迅速に立ち上げる必要があります。初期段階では、Tableau Embedding API v3を使用してダッシュボードを表示できる最小限の環境を構築し、後続のフェーズで機能を拡張していきます。現時点では複雑なバックエンド・データベース構成は不要です。

### 提案ソリューション
以下の要素を含むミニマルなプロジェクト基盤を構築します：

1. **フロントエンド環境**: Next.js 15+ App Routerプロジェクト（Tableau Embedding API v3統合）
2. **バックエンド環境**: FastAPI（ヘルスチェックとモックAPIのみ、データベース不要）
3. **開発ツール**: ESLint/Prettier、Ruff設定
4. **CI/CDパイプライン**: GitHub Actionsによる基本的な自動テスト・リント
5. **ドキュメント**: README、環境構築手順

### 成功基準
- [ ] `npm run dev`でフロントエンドが起動する
- [ ] Tableau Embedding API v3でダッシュボードが表示される（読み込み失敗時はエラーメッセージと再読込ボタンを表示）
- [ ] `python -m uvicorn app.main:app --reload`でバックエンドAPIが起動する
- [ ] フロントエンドからバックエンドのヘルスチェックAPIが呼び出せる
- [ ] GitHub Actionsで以下のコマンドが自動実行される:
  - フロントエンド: `npm run lint`, `npm run format:check`, `npm run type-check`, `npm run test`
  - バックエンド: `ruff check app/ tests/`, `ruff format --check app/ tests/`, `mypy .`, `pytest --cov=app`
- [ ] フロントエンド・バックエンド両方に最低1つの実行可能なテストが存在する
- [ ] 新規開発者が30分以内に環境構築を完了できる（M2 Mac 16GB/有線回線での目安）

### スコープ外
- データベース・ORMの設定（後続フェーズで追加）
- 認証・認可機能（後続フェーズで追加）
- 本番環境へのデプロイ設定
- AIチャット機能（別機能として実装）
- レポート生成機能（別機能として実装）

---

## ユーザーストーリー

### 主要ユーザーストーリー

#### ストーリー1: 開発者はローカル環境でアプリケーションを起動できる
**役割**: 新規参加開発者として
**要望**: ローカル環境で即座に開発を開始したい
**理由**: モックアプリケーションの動作を確認し、開発を進めるため

**受け入れ基準**:
- [ ] `git clone`後、READMEの手順に従って環境構築ができる
- [ ] `npm install` → `npm run dev`でフロントエンドが起動する
- [ ] `pip install -r requirements.txt` → `uvicorn`でバックエンドが起動する
- [ ] `http://localhost:3000`でフロントエンドにアクセスできる
- [ ] `http://localhost:8000/docs`でFastAPI Swaggerドキュメントにアクセスできる
- [ ] ホットリロードが有効で、コード変更が即座に反映される

#### ストーリー2: 開発者はTableauダッシュボードを埋め込んで表示できる
**役割**: 開発者として
**要望**: Tableau Embedding API v3を使用してダッシュボードを表示したい
**理由**: Tableauダッシュボード統合の基盤を確立するため

**受け入れ基準**:
- [ ] `<tableau-viz>`ウェブコンポーネントが動作する
- [ ] Tableau Public/Serverのダッシュボードが埋め込まれて表示される
- [ ] ブラウザコンソールにエラーが表示されない
- [ ] レスポンシブデザインでダッシュボードが適切にリサイズされる

#### ストーリー3: 開発者はコード品質ツールを使用できる
**役割**: 開発者として
**要望**: コードの品質を自動的に保証したい
**理由**: チーム全体で一貫したコードスタイルを維持するため

**受け入れ基準**:
- [ ] フロントエンドで`npm run lint`と`npm run format`が実行できる
- [ ] バックエンドで`ruff check`と`ruff format`が実行できる
- [ ] TypeScript型チェックが有効になっている
- [ ] PR作成時にGitHub Actionsでリント・テストが自動実行される

---

## 技術要件

### 機能要件

1. **フロントエンド環境**
   - Next.js（最新安定版、セットアップ時に決定）のインストールと設定
   - TypeScript strict modeの有効化
   - Tailwind CSS + shadcn/uiのセットアップ
   - Tableau Embedding API v3のスクリプト読み込み
   - ESLint + Prettierの設定
   - Jest + React Testing Libraryの基本テスト環境
   - **バージョン固定**: package.jsonとpackage-lock.jsonでバージョンを固定

2. **バックエンド環境**
   - FastAPI（最新安定版、セットアップ時に決定）の最小構成プロジェクト
   - Pydanticスキーマの基本設定（ヘルスチェック用）
   - Ruffのリント環境
   - pytestの基本テスト環境
   - データベース接続は不要
   - **バージョン固定**: requirements.txtで依存関係バージョンを固定（例: `fastapi==0.104.1`）

3. **Tableau統合**
   - Tableau Embedding API v3のスクリプト読み込み設定
   - `<tableau-viz>`ウェブコンポーネントの実装
   - サンプルダッシュボードURL設定（環境変数経由）

4. **開発ツール**
   - 環境変数管理（.env.example）
   - VS Code推奨設定（.vscode/settings.json）
   - GitHub Actionsワークフロー（リント・テスト）

### 非機能要件

#### パフォーマンス
- **起動時間**: フロントエンド起動は10秒以内、バックエンド起動は5秒以内
- **ホットリロード**: フロントエンド変更反映は2秒以内
- **初回ビルド**: npm install + pip installは3分以内

#### セキュリティ
- **環境変数**: `.env`, `.env.local`, `.env.*.local`ファイルは`.gitignore`に含める（`.env.example`のみリポジトリに含める）
- **CORS設定**: 開発環境では`http://localhost:3000`のみ許可（FastAPI側で`OPTIONS`/`HEAD`メソッド許可、`/api/v1`プレフィックス単位で設定）
- **依存関係スキャン**: Dependabotによる脆弱性チェック有効化

#### アクセシビリティ
- **開発者体験**: 明確なエラーメッセージとドキュメント
- **環境構築**: macOS、Linuxで動作確認（Windowsは非推奨・動作保証なし）

#### 互換性
- **ブラウザ**: モダンブラウザ（Chrome、Firefox、Safari、Edge - 最新2バージョン）
- **Node.js**: 20.x以上
- **Python**: 3.12以上
- **Tableau**: Embedding API v3（2021.4以降のTableau環境）

---

## UI/UX設計

### ユーザーフロー

```
開発者ジャーニー:
1. 開発者がリポジトリをクローン
2. READMEの手順に従って環境構築（npm install、pip install）
3. フロントエンドとバックエンドを別ターミナルで起動
4. ブラウザで http://localhost:3000 を開く
5. Tableauダッシュボードが表示されることを確認
6. API疎通確認ボタンでバックエンド接続を確認
```

### ワイヤーフレーム/モックアップ

**初期フロントエンド画面**:
```
┌─────────────────────────────────────────┐
│ Tableau Dashboard App                   │
├─────────────────────────────────────────┤
│                                         │
│  ┌───────────────────────────────────┐ │
│  │                                   │ │
│  │   Tableau Dashboard               │ │
│  │   (Embedding API v3)              │ │
│  │                                   │ │
│  │   <tableau-viz>                   │ │
│  │     src="..."                     │ │
│  │   </tableau-viz>                  │ │
│  │                                   │ │
│  └───────────────────────────────────┘ │
│                                         │
│  [API疎通確認ボタン]                    │
│  Status: ●健全                          │
│                                         │
└─────────────────────────────────────────┘
```

**FastAPI Swagger UI**:
- `/docs`でSwagger UIが表示される
- サンプルエンドポイント（`GET /api/v1/health`）が動作する

### デザイン要件
- **レイアウト**: レスポンシブデザイン
- **コンポーネント**: shadcn/uiの基本コンポーネント（Button、Card）
- **ブランディング**: シンプルなTailwind CSSデフォルトテーマ

---

## API契約

### エンドポイント

#### `GET /api/v1/health`
**説明**: APIサーバーの稼働状態を確認するヘルスチェックエンドポイント

**リクエスト**:
```http
GET /api/v1/health HTTP/1.1
Host: localhost:8000
```

**レスポンス**（200 OK）:
```json
{
  "status": "healthy",
  "timestamp": "2024-12-13T12:34:56.789Z",
  "version": "0.1.0"
}
```

**レスポンス仕様**:
- `timestamp`: ISO 8601形式のUTC時刻（サーバー現在時刻、動的生成）
- `version`: バージョン番号（環境変数`APP_VERSION`から取得、デフォルト`0.1.0`）

**エラーレスポンス**:
なし（常に200を返す）

---

## データベーススキーマ

**この段階ではデータベースを使用しません。**

後続のフェーズで以下が必要になった際に追加します：
- ユーザー認証機能 → `users`テーブル
- セッション管理 → `sessions`テーブル
- チャット履歴 → `chat_messages`テーブル

---

## Tableau Embedding API v3統合

### 基本実装

#### スクリプト読み込み（`app/layout.tsx`）
```tsx
export default function RootLayout({ children }: { children: React.ReactNode }) {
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

#### Tableauコンポーネント（`components/tableau-dashboard.tsx`）
```tsx
'use client'

import { useState } from 'react'

export function TableauDashboard({ dashboardUrl }: { dashboardUrl: string }) {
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
    // ダッシュボードをリロード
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
          {isLoading && <div className="text-center">読み込み中...</div>}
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

// TypeScript型定義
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
```

#### 環境変数（`.env.local`）
```bash
# Tableau Dashboard URL (Tableau Public公式サンプル)
# サンプル1: World Indicators - GDP per capita (推奨)
NEXT_PUBLIC_TABLEAU_DASHBOARD_URL=https://public.tableau.com/views/WorldIndicators/GDPpercapita

# サンプル2: Regional Sample Workbook
# NEXT_PUBLIC_TABLEAU_DASHBOARD_URL=https://public.tableau.com/views/RegionalSampleWorkbook/Storms

# サンプル3: COVID-19 Dashboard
# NEXT_PUBLIC_TABLEAU_DASHBOARD_URL=https://public.tableau.com/views/COVID-19Cases_15840488375320/Dashboard1
```

---

## セキュリティ考慮事項

### 脅威モデル
- **脅威1: 環境変数の漏洩**
  - **緩和策**: `.env`を`.gitignore`に含め、`.env.example`のみをリポジトリに含める

- **脅威2: 依存関係の脆弱性**
  - **緩和策**: Dependabotを有効化し、定期的な依存関係更新を実施

### セキュリティ対策
- **CORS設定**: 開発環境では`http://localhost:3000`のみ許可
- **XSS対策**: Next.jsのデフォルトXSS保護を使用
- **環境変数**: TableauダッシュボードURLは`NEXT_PUBLIC_`プレフィックスで公開
- **gitignore設定**: `.env`, `.env.local`, `.env.*.local`をgitignoreに含める

### コンプライアンス
- [ ] `.env`, `.env.local`, `.env.*.local`ファイルが`.gitignore`に含まれている
- [ ] `.env.example`ファイルがリポジトリに存在する
- [ ] Dependabotが有効化されている

---

## テスト戦略

### ユニットテスト
- [ ] バックエンドヘルスチェックエンドポイントのテスト（カバレッジ100%）
- [ ] フロントエンドコンポーネントの基本レンダリングテスト
- [ ] 最低1つの実行可能なテストケースが存在すること（フロントエンド・バックエンド両方）

### 統合テスト
- [ ] フロントエンドからバックエンドAPIへの接続テスト

### E2Eテスト
- [ ] **TODO（最小検証）**: PlaywrightまたはJest-domで`<tableau-viz>`要素の存在確認とロード完了を検証（最低1ケース）
- [ ] 完全なE2Eテストスイートは後続フェーズで追加

### パフォーマンステスト
この段階では未実施（後続フェーズで追加）

---

## 依存関係

### 内部依存関係
なし（新規プロジェクト）

### 外部依存関係
- **Node.js 20.x**: フロントエンド開発・ビルド
- **Python 3.12**: バックエンド開発
- **Tableau Embedding API v3**: CDN経由で読み込み

### ブロッキング課題
なし

---

## リスクと緩和策

| リスク | 確率 | 影響度 | 緩和策 |
|------|-------------|--------|------------|
| Tableau Embedding API v3の読み込み失敗 | 低 | 高 | エラーハンドリングとフォールバック画面を実装（エラーメッセージ + 再読込ボタン） |
| 依存関係のバージョン競合 | 中 | 中 | requirements.txtとpackage.jsonでバージョンを固定 |
| ブラウザ互換性問題 | 低 | 中 | モダンブラウザのみサポート（Tableau API要件） |
| CI/CDキャッシュなし環境での初回ビルド時間超過 | 中 | 低 | npm/pipキャッシュ有効化、3分目標は「M2 Mac 16GB/有線回線」前提と明記 |
| Tableau Public以外（Tableau Server/Online）での認証未対応 | 高 | 中 | 初期はTableau Publicのみサポート、認証方式（Connected Apps/Trusted Auth）は後続フェーズで検討 |

---

## 未解決の質問

- [ ] **Q1**: Next.jsとFastAPIの固定する具体バージョンはいつ決めるか？
  - **候補**: セットアップ時に最新安定版（LTS）を採用し、package.json/requirements.txtで固定
  - **決定時期**: 実装開始時

- [ ] **Q2**: Tableauダッシュボードの認証方法（Connected Apps、Trusted Authentication）はどれを採用するか？
  - **A**: 初期はTableau Publicで認証不要、Tableau Server/Online対応は後続フェーズで検討
  - **検証スコープ**: 認証方式選択と最小検証は後続フェーズに含める

- [ ] **Q3**: CI/CDジョブの最小構成をどうするか？
  - **候補**: フロントエンド用・バックエンド用を分ける、キャッシュ戦略（pnpm/npm cache）
  - **目標実行時間**: フロントエンドジョブ2-3分、バックエンドジョブ1-2分

- [ ] **Q4**: READMEに記載する環境構築手順のOS範囲
  - **決定**: macOS/Linux正式サポート、Windowsは非推奨（動作保証なし）

- [ ] **Q5**: AIチャット機能のプロバイダー（OpenAI、Azure OpenAI、Anthropic Claude）はどれを使用するか？
  - **A**: 後続の機能仕様で決定

- [ ] **Q6**: 本番環境のデプロイ先はAzureのどのサービス（App Service、Container Apps、AKS）を使用するか？
  - **A**: デプロイ仕様で決定

---

## 参考資料

- [Next.js 15 Documentation](https://nextjs.org/docs)
- [FastAPI Documentation](https://fastapi.tiangolo.com/)
- [Tableau Embedding API v3 Documentation](https://help.tableau.com/current/api/embedding_api/en-us/index.html)
- [Tableau Embedding API v3 Reference](https://help.tableau.com/current/api/embedding_api/en-us/reference/index.html)
- [shadcn/ui Documentation](https://ui.shadcn.com/)
- [GitHub Actions Documentation](https://docs.github.com/en/actions)

---

**承認**

- [ ] プロダクトオーナーがレビューして承認
- [ ] テクニカルリードがレビューして承認
- [ ] 実装計画の準備完了
