Tableau Dashboard Integration Guide

Next.js アプリケーションに Tableau Public ダッシュボードを組み込む完全ガイド

## 概要

### プロジェクトの目的

Tableau Embedding API v3 を使用して Tableau Public ダッシュボードを Next.js 15+アプリケーションに統合

サーバーサイドレンダリング（SSR）に対応したモダンな実装

### 主な機能

Tableau Embedding API v3 統合

サーバーサイドレンダリング（SSR）対応

エラーハンドリングと再読込機能

ローディング状態の表示

レスポンシブデザイン

### 技術スタック

フロントエンド: Next.js 15+、React 19+、TypeScript 5+

Tableau API: Embedding API v3

スタイリング: Tailwind CSS

## 前提条件

### 必要な環境

Node.js 20.x 以上

Next.js 15.x 以上

React 19.x 以上

TypeScript 5.x 以上

### 必要なパッケージ

next: ^16.0.10

react: ^19.0.0

react-dom: ^19.0.0

## プロジェクト構造

### ディレクトリ構成

frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx （Tableau API スクリプト読み込み）
│   │   └── page.tsx （ダッシュボード表示ページ）
│   ├── components/
│   │   ├── tableau-dashboard.tsx （Tableau ダッシュボードコンポーネント）
│   │   └── health-check-button.tsx （APIヘルスチェック）
│   ├── lib/
│   │   └── api-client.ts （バックエンドAPIクライアント）
│   └── types/
│       └── api.ts （TypeScript 型定義）
├── next.config.ts （Next.js 設定）
├── tsconfig.json （TypeScript 設定 - baseUrl: ".", paths: "@/*": ["./src/*"]）
└── .env.local （環境変数）

### ファイルの役割

src/app/layout.tsx: Tableau Embedding API v3 スクリプトをグローバルに読み込む

src/components/tableau-dashboard.tsx: ダッシュボード表示コンポーネント（SSR 対応、エラーハンドリング）

src/lib/api-client.ts: バックエンドAPIとの通信を担当するクライアント

src/types/api.ts: API関連の TypeScript 型定義

.env.local: ダッシュボード URL などの環境変数

**重要**: `tsconfig.json`で`baseUrl: "."`と`paths: { "@/*": ["./src/*"] }`を設定することで、`@/`プレフィックスで`src/`内のファイルをインポートできます

## セットアップ手順

### 1. 環境変数の設定

.env.local ファイルを作成

Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:8000

Tableau Dashboard URL
NEXT_PUBLIC_TABLEAU_DASHBOARD_URL=https://public.tableau.com/views/SuperstoreDashboard/Overview

Application Name
NEXT_PUBLIC_APP_NAME=Tableau Dashboard App

重要ポイント:
環境変数は NEXT*PUBLIC*プレフィックスが必要（クライアントサイドで使用するため）、
.env.local は.gitignore に追加してコミットしない

### 2. Tableau API スクリプトの読み込み

app/layout.tsx で Tableau Embedding API v3 を読み込む

実装コード:
import Script from 'next/script'

export default function RootLayout

ポイント:
strategy="beforeInteractive": ページがインタラクティブになる前にスクリプトを読み込む
type="module": ES Module として読み込む

### 3. TypeScript 型定義の作成

**注意**: Tableau Web Componentの型定義は、コンポーネント内で直接`@ts-expect-error`を使用するか、
グローバル型定義ファイルで定義します（現在のプロジェクトではコンポーネント内で`@ts-expect-error`を使用）

### 4. TableauDashboard コンポーネントの実装

src/components/tableau-dashboard.tsx を作成

主要な実装ポイント:
'use client'ディレクティブ（Client Component 化）
isMounted フラグで SSR 対応
DOM イベントリスナーで firstinteractive イベントを処理
エラーハンドリングとタイムアウト実装

### 5. ページでの使用

app/page.tsx でコンポーネントを使用

実装例:
import TableauDashboard from '@/components/tableau-dashboard'

dashboardUrl: 環境変数から取得
height: ヘッダーなどを考慮して動的に計算

## 実装の重要ポイント

### SSR 対応の実装

課題: Next.js 15 の App Router では、デフォルトで Server Component になる

解決方法:
'use client'ディレクティブをコンポーネント先頭に追加
useEffect で isMounted フラグを使用
マウント前は代替 UI（ローディング）を表示

実装パターン:
const isMounted, setIsMounted = useState（false）

useEffect（（）=>
setIsMounted（true）
, []）

if (!isMounted)
return LoadingFallback

### Tableau API イベントの処理

主要なイベント:
firstinteractive: ダッシュボードがはじめてインタラクティブになった
error: エラーが発生した
tabswitched: タブが切り替わった
filterchanged: フィルターが変更された

実装方法: DOM イベントリスナーを使用（React のプロパティでは動作しない）

コード例:
useEffect（（）=>
const viz = document.getElementById（'tableauViz'）
if（!viz）return

const handleVizLoad =（）=>
setIsLoading（false）
setError（null）

viz.addEventListener（'firstinteractive', handleVizLoad）

return（）=>
viz.removeEventListener（'firstinteractive', handleVizLoad）

, [isMounted]）

### エラーハンドリング

3 つの対策:
DOM イベントリスナーで error イベントをキャッチ
10 秒経過後に強制的にローディング解除（タイムアウト）
ユーザーが手動でリトライできる再読込ボタン

タイムアウト実装:
const timeout = setTimeout(() =>
if (isLoading)
setIsLoading(false)

, 10000)

## トラブルシューティング

### ハイドレーションエラー

症状: A tree hydrated but some attributes of the server rendered HTML didn't match

原因: Tableau Web Component がクライアント側で属性を追加するため、SSR との不一致が発生

解決方法: isMounted フラグでクライアントサイドのみレンダリング

### Excel データソースエラー

症状: Microsoft Excel（レガシー）接続タイプは Linux でサポートされていません

原因: Tableau Public のサーバーが Linux 環境のため、レガシー Excel 接続が非対応

解決方法:
別のダッシュボードを使用
Tableau Public Gallery から動作確認済みダッシュボードを選択
https://public.tableau.com/app/discover

### ダッシュボードが表示されない

確認ポイント 1: 環境変数が正しく設定されているか

echo $NEXT_PUBLIC_TABLEAU_DASHBOARD_URL

確認ポイント 2: 環境変数変更後に開発サーバーを再起動したか

npm run dev

確認ポイント 3: ブラウザコンソールでエラーメッセージを確認
F12 で開発者ツールを開く
Console タブでエラーを確認

確認ポイント 4: ダッシュボード URL の形式が正しいか
正しい形式: https://public.tableau.com/views/[WorkbookName]/[DashboardName]
クエリパラメーターは不要（?:language=ja-JP などは削除）

### ローディングが消えない

原因: firstinteractive イベントが発火していない

解決方法:
タイムアウト（10 秒）が実装されているので自動的に解除される
ブラウザコンソールでイベント発火を確認

確認コード:
document.getElementById（'tableauViz'）.addEventListener（'firstinteractive',（）=>
console.log（'Tableau dashboard loaded!'）
）

## ベストプラクティス

### ダッシュボード選定

推奨:
Tableau Public Gallery の公式ダッシュボード
シンプルなデータソース（CSV など）
埋め込み許可されているダッシュボード

非推奨:
レガシー Excel データソース使用
プライベート/認証必要なダッシュボード
埋め込み制限のあるダッシュボード

### パフォーマンス最適化

高さを動的に計算（ヘッダーなどを考慮）

height="calc(100vh - 145px)"

不要なツールバーを非表示

toolbar="hidden"

タブを非表示にして軽量化

hide-tabs

### レスポンシブデザイン

デバイスに応じた表示

tableau-viz
device="default" // Tableau 側で自動判定
width="100%" // 親要素に合わせる
height="100vh" // ビューポート全体

### セキュリティ

.env.local は Git にコミットしない

echo ".env.local" >> .gitignore

.env.example をテンプレートとして提供

cp .env.local .env.example
.env.example から機密情報を削除してコミット

### アクセシビリティ

ローディング状態に aria-label を追加

div role="status" aria-live="polite"
p className="sr-only">ダッシュボードを読み込み中...

エラーメッセージに role="alert"を追加

div role="alert" aria-live="assertive"
p>エラーメッセージ

## 動作確認済みダッシュボード

### Superstore Dashboard

URL: https://public.tableau.com/views/SuperstoreDashboard_16709573699130/SuperstoreDashboard

内容: スーパーストアの売上分析

### World Population

URL: https://public.tableau.com/views/WorldPopulationDashboard_17011419783230/Dashboard1

内容: 世界人口統計

### COVID-19 Cases

URL: https://public.tableau.com/views/COVID-19Cases_16844761560010/Dashboard1

内容: COVID-19 感染者数

### Regional Sample

URL: https://public.tableau.com/views/RegionalSampleWorkbook/Storms

内容: 地域別サンプルデータ

## 参考リンク

### 公式ドキュメント

Tableau Embedding API v3
https://help.tableau.com/current/api/embedding_api/en-us/index.html

Next.js Documentation
https://nextjs.org/docs

Tableau Public Gallery
https://public.tableau.com/app/discover

### リポジトリ

プロジェクトリポジトリ: /Users/iwamurahayato/myproject/0-tech-swat/20251212-tableau-app

## まとめ

### 実装の重要ポイント

Tableau Embedding API v3 を beforeInteractive で読み込む

TypeScript 型定義で tableau-viz を定義

isMounted フラグで SSR 対応

DOM イベントリスナーで firstinteractive イベントを処理

エラーハンドリングとタイムアウト実装

### 次のステップ

カスタムフィルター機能の追加

ダッシュボード間のナビゲーション実装

パフォーマンスモニタリング追加

ユーザー操作のログ収集
