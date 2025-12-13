# Tableau Dashboard Integration Guide

Next.jsアプリケーションにTableau Public ダッシュボードを組み込む方法についての完全ガイド

## 目次

1. [概要](#概要)
2. [前提条件](#前提条件)
3. [セットアップ手順](#セットアップ手順)
4. [実装詳細](#実装詳細)
5. [トラブルシューティング](#トラブルシューティング)
6. [ベストプラクティス](#ベストプラクティス)

---

## 概要

このガイドでは、Tableau Embedding API v3を使用してTableau PublicダッシュボードをNext.js 15+アプリケーションに統合する方法を説明します。

### 主な機能

- ✅ Tableau Embedding API v3統合
- ✅ サーバーサイドレンダリング（SSR）対応
- ✅ エラーハンドリングと再読込機能
- ✅ ローディング状態の表示
- ✅ レスポンシブデザイン

---

## 前提条件

### 必要な環境

- **Node.js**: 20.x以上
- **Next.js**: 15.x以上
- **React**: 19.x以上
- **TypeScript**: 5.x以上

### 必要なパッケージ

```json
{
  "dependencies": {
    "next": "^16.0.10",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  }
}
```

---

## セットアップ手順

### 1. プロジェクトディレクトリ構造

```
frontend/
├── app/
│   ├── layout.tsx          # Tableau APIスクリプト読み込み
│   └── page.tsx            # ダッシュボード表示ページ
├── components/
│   └── tableau-dashboard.tsx  # Tableauダッシュボードコンポーネント
├── types/
│   └── tableau.d.ts        # TypeScript型定義
└── .env.local              # 環境変数
```

### 2. 環境変数の設定

`.env.local`ファイルを作成：

```bash
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

# Tableau Dashboard URL
NEXT_PUBLIC_TABLEAU_DASHBOARD_URL=https://public.tableau.com/views/SuperstoreDashboard/Overview

# Application Name
NEXT_PUBLIC_APP_NAME=Tableau Dashboard App
```

**重要**:
- 環境変数は`NEXT_PUBLIC_`プレフィックスが必要（クライアントサイドで使用するため）
- `.env.local`は`.gitignore`に追加してコミットしない

### 3. Tableau API スクリプトの読み込み

`app/layout.tsx`でTableau Embedding API v3を読み込む：

```tsx
import Script from 'next/script'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ja">
      <head>
        <Script
          type="module"
          src="https://public.tableau.com/javascripts/api/tableau.embedding.3.latest.min.js"
          strategy="beforeInteractive"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
```

**ポイント**:
- `strategy="beforeInteractive"`: ページがインタラクティブになる前にスクリプトを読み込む
- `type="module"`: ES Moduleとして読み込む

### 4. TypeScript型定義の作成

`types/tableau.d.ts`を作成：

```typescript
/**
 * Tableau Embedding API v3 TypeScript型定義
 */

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
          device?: 'default' | 'desktop' | 'tablet' | 'phone'
        },
        HTMLElement
      >
    }
  }
}

export {}
```

**ポイント**:
- `<tableau-viz>`カスタム要素をReact/TypeScriptで使えるようにする
- 属性はケバブケース（例: `hide-tabs`）で定義

### 5. TableauDashboardコンポーネントの実装

`components/tableau-dashboard.tsx`を作成：

```tsx
'use client'

/// <reference types="../types/tableau" />

import { useState, useEffect } from 'react'

interface TableauDashboardProps {
  dashboardUrl: string
  height?: string
  width?: string
  toolbar?: 'top' | 'bottom' | 'hidden'
}

export function TableauDashboard({
  dashboardUrl,
  height = '100vh',
  width = '100%',
  toolbar = 'bottom',
}: TableauDashboardProps) {
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  // クライアントサイドでのみレンダリング
  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Tableau vizのイベントリスナー設定
  useEffect(() => {
    if (!isMounted) return

    const viz = document.getElementById('tableauViz')
    if (!viz) return

    const handleVizLoad = () => {
      setIsLoading(false)
      setError(null)
    }

    const handleVizError = () => {
      setError('Tableauダッシュボードの読み込みに失敗しました')
      setIsLoading(false)
    }

    // イベントリスナーを追加
    viz.addEventListener('firstinteractive', handleVizLoad)
    viz.addEventListener('error', handleVizError)

    // タイムアウト: 10秒経過後にローディングを解除
    const timeout = setTimeout(() => {
      if (isLoading) {
        setIsLoading(false)
      }
    }, 10000)

    return () => {
      viz.removeEventListener('firstinteractive', handleVizLoad)
      viz.removeEventListener('error', handleVizError)
      clearTimeout(timeout)
    }
  }, [isMounted, isLoading])

  const handleReload = () => {
    setError(null)
    setIsLoading(true)
    window.location.reload()
  }

  // SSR時のフォールバック
  if (!isMounted) {
    return (
      <div className="w-full" style={{ height }}>
        <div className="flex items-center justify-center h-full bg-gray-50">
          <div className="text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
            <p className="mt-2 text-sm text-gray-600">読み込み中...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full" style={{ height }}>
      {error ? (
        <div className="flex flex-col items-center justify-center h-full gap-4 bg-gray-50">
          <div className="text-center">
            <svg
              className="mx-auto h-12 w-12 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">読み込みエラー</h3>
            <p className="mt-1 text-sm text-gray-500">{error}</p>
          </div>
          <button
            onClick={handleReload}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            再読込
          </button>
        </div>
      ) : (
        <>
          {isLoading && (
            <div className="flex items-center justify-center h-full bg-gray-50">
              <div className="text-center">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                <p className="mt-2 text-sm text-gray-600">ダッシュボードを読み込み中...</p>
              </div>
            </div>
          )}
          <tableau-viz
            id="tableauViz"
            src={dashboardUrl}
            width={width}
            height={height}
            hide-tabs
            toolbar={toolbar}
          />
        </>
      )}
    </div>
  )
}
```

### 6. ページでの使用

`app/page.tsx`でコンポーネントを使用：

```tsx
import { TableauDashboard } from '@/components/tableau-dashboard'

export default function Home() {
  const dashboardUrl =
    process.env.NEXT_PUBLIC_TABLEAU_DASHBOARD_URL ||
    'https://public.tableau.com/views/WorldIndicators/GDPpercapita'

  return (
    <div className="min-h-screen">
      <header className="bg-white shadow-sm border-b p-4">
        <h1 className="text-2xl font-bold">Tableau Dashboard App</h1>
      </header>

      <main className="flex-1">
        <TableauDashboard
          dashboardUrl={dashboardUrl}
          height="calc(100vh - 80px)"
        />
      </main>
    </div>
  )
}
```

---

## 実装詳細

### Tableau Embedding API v3のイベント

Tableau Web Componentは以下のイベントを発火します：

| イベント名 | 説明 | タイミング |
|----------|------|----------|
| `firstinteractive` | ダッシュボードが初めてインタラクティブになった | 初回読み込み完了時 |
| `error` | エラーが発生した | 読み込み失敗時 |
| `tabswitched` | タブが切り替わった | タブ変更時 |
| `filterchanged` | フィルターが変更された | フィルター操作時 |

### SSR対応の実装

Next.js 15のApp Routerでは、デフォルトでServer Componentになるため、以下の対応が必要です：

1. **`'use client'`ディレクティブ**: コンポーネント先頭に追加
2. **クライアントマウント検出**: `useEffect`で`isMounted`フラグを使用
3. **条件付きレンダリング**: マウント前は代替UIを表示

```tsx
const [isMounted, setIsMounted] = useState(false)

useEffect(() => {
  setIsMounted(true)
}, [])

if (!isMounted) {
  return <LoadingFallback />
}
```

### エラーハンドリング

3つのエラー対策を実装：

1. **DOMイベントリスナー**: `error`イベントをキャッチ
2. **タイムアウト**: 10秒経過後に強制的にローディング解除
3. **再読込ボタン**: ユーザーが手動でリトライ可能

---

## トラブルシューティング

### 問題1: ハイドレーションエラー

**エラーメッセージ**:
```
A tree hydrated but some attributes of the server rendered HTML
didn't match the client properties.
```

**原因**: Tableau Web Componentがクライアント側で属性を追加するため、SSRとの不一致が発生

**解決方法**: `isMounted`フラグでクライアントサイドのみレンダリング

### 問題2: Excelデータソースエラー

**エラーメッセージ**:
```
Microsoft Excel (レガシー) 接続タイプは Linux でサポートされていません
```

**原因**: Tableau PublicのサーバーがLinux環境のため、レガシーExcel接続が非対応

**解決方法**:
- 別のダッシュボードを使用
- Tableau Public Gallery（https://public.tableau.com/app/discover）から動作確認済みダッシュボードを選択

### 問題3: ダッシュボードが表示されない

**確認ポイント**:

1. **環境変数の確認**:
   ```bash
   # .env.localが正しく設定されているか
   echo $NEXT_PUBLIC_TABLEAU_DASHBOARD_URL
   ```

2. **開発サーバーの再起動**:
   ```bash
   # 環境変数変更後は必ず再起動
   npm run dev
   ```

3. **ブラウザコンソールの確認**:
   - F12で開発者ツールを開く
   - Consoleタブでエラーメッセージを確認

4. **ダッシュボードURLの形式**:
   ```
   正しい形式: https://public.tableau.com/views/[WorkbookName]/[DashboardName]

   クエリパラメータは不要:
   ❌ ?:language=ja-JP&:sid=...
   ✅ シンプルなURLを使用
   ```

### 問題4: ローディングが消えない

**原因**: `firstinteractive`イベントが発火していない

**解決方法**:
- タイムアウト（10秒）が実装されているので自動的に解除される
- ブラウザコンソールでイベント発火を確認：
  ```javascript
  document.getElementById('tableauViz').addEventListener('firstinteractive', () => {
    console.log('Tableau dashboard loaded!')
  })
  ```

---

## ベストプラクティス

### 1. ダッシュボード選定

✅ **推奨**:
- Tableau Public Galleryの公式ダッシュボード
- シンプルなデータソース（CSVなど）
- 埋め込み許可されているダッシュボード

❌ **非推奨**:
- レガシーExcelデータソース使用
- プライベート/認証必要なダッシュボード
- 埋め込み制限のあるダッシュボード

### 2. パフォーマンス最適化

```tsx
// 高さを動的に計算（ヘッダーなどを考慮）
height="calc(100vh - 145px)"

// 不要なツールバーを非表示
toolbar="hidden"

// タブを非表示にして軽量化
hide-tabs
```

### 3. レスポンシブデザイン

```tsx
// デバイスに応じた表示
<tableau-viz
  device="default"  // Tableau側で自動判定
  width="100%"      // 親要素に合わせる
  height="100vh"    // ビューポート全体
/>
```

### 4. セキュリティ

```bash
# .env.localはGitにコミットしない
echo ".env.local" >> .gitignore

# .env.exampleをテンプレートとして提供
cp .env.local .env.example
# .env.exampleから機密情報を削除してコミット
```

### 5. アクセシビリティ

```tsx
// ローディング状態にaria-labelを追加
<div role="status" aria-live="polite">
  <p className="sr-only">ダッシュボードを読み込み中...</p>
</div>

// エラーメッセージにrole="alert"を追加
<div role="alert" aria-live="assertive">
  <p>{error}</p>
</div>
```

---

## 参考リンク

### 公式ドキュメント

- [Tableau Embedding API v3](https://help.tableau.com/current/api/embedding_api/en-us/index.html)
- [Next.js Documentation](https://nextjs.org/docs)
- [Tableau Public Gallery](https://public.tableau.com/app/discover)

### 動作確認済みダッシュボード

1. **Superstore Dashboard**
   ```
   https://public.tableau.com/views/SuperstoreDashboard_16709573699130/SuperstoreDashboard
   ```

2. **World Population**
   ```
   https://public.tableau.com/views/WorldPopulationDashboard_17011419783230/Dashboard1
   ```

3. **COVID-19 Cases**
   ```
   https://public.tableau.com/views/COVID-19Cases_16844761560010/Dashboard1
   ```

4. **Regional Sample**
   ```
   https://public.tableau.com/views/RegionalSampleWorkbook/Storms
   ```

---

## まとめ

このガイドに従うことで、Next.js 15+アプリケーションにTableau Publicダッシュボードを統合できます。

**重要なポイント**:
1. Tableau Embedding API v3を`beforeInteractive`で読み込む
2. TypeScript型定義で`<tableau-viz>`を定義
3. `isMounted`フラグでSSR対応
4. DOMイベントリスナーで`firstinteractive`イベントを処理
5. エラーハンドリングとタイムアウト実装

**次のステップ**:
- カスタムフィルター機能の追加
- ダッシュボード間のナビゲーション実装
- パフォーマンスモニタリング追加
