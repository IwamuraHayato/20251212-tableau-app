# GitHub CLI (gh) 使い方ガイド

作成日: 2024-12-13

## 概要

GitHub CLI (`gh`) は、GitHubの公式コマンドラインツールです。ターミナルからGitHub操作ができます。

## インストール確認

```bash
# バージョン確認
gh --version

# 認証状態確認
gh auth status
```

## 基本コマンド

### リポジトリ操作

```bash
# リポジトリを作成
gh repo create <リポジトリ名> --public --description "説明"

# リポジトリを表示
gh repo view

# リポジトリをクローン
gh repo clone <ユーザー名>/<リポジトリ名>

# リポジトリをブラウザで開く
gh repo view --web
```

### Pull Request（PR）操作

#### PR作成

```bash
# 基本的なPR作成
gh pr create --title "タイトル" --body "説明"

# ベースブランチを指定
gh pr create --base develop --title "feat: 新機能追加"

# 詳細指定
gh pr create \
  --base develop \
  --title "feat: ユーザー認証機能を追加" \
  --body "## 概要
ユーザー認証機能を実装しました。

## 変更内容
- JWT認証の実装
- ログイン/ログアウトAPI" \
  --assignee @me \
  --reviewer username \
  --label enhancement
```

#### PR確認

```bash
# PR一覧を表示
gh pr list

# 特定のPRを表示
gh pr view 1

# PRをブラウザで開く
gh pr view 1 --web

# PRのステータス確認
gh pr status

# PRの差分を表示
gh pr diff 1
```

#### PRマージ

```bash
# Squash and merge（推奨）
gh pr merge 1 --squash

# ブランチも削除
gh pr merge 1 --squash --delete-branch

# マージ＋自動削除
gh pr merge 1 --squash --delete-branch --auto
```

#### PRチェックアウト

```bash
# PR #1のブランチにチェックアウト
gh pr checkout 1
```

### Issue操作

```bash
# Issue一覧を表示
gh issue list

# Issueを作成
gh issue create --title "バグ: ログインできない" --body "詳細な説明"

# Issueを表示
gh issue view 123

# Issueをブラウザで開く
gh issue view 123 --web

# Issueをクローズ
gh issue close 123
```

### Secrets操作

```bash
# Secretsの一覧を表示
gh secret list

# Secretを設定（対話式）
gh secret set ANTHROPIC_API_KEY
# プロンプト: Paste your secret (⏎ to finish):
# ここでAPI Keyを貼り付けてEnter

# Secretを設定（ファイルから）
gh secret set API_KEY < api-key.txt

# Secretを削除
gh secret remove ANTHROPIC_API_KEY
```

### GitHub Actions操作

```bash
# Actionsの実行履歴を表示
gh run list

# 最新の実行を表示
gh run list --limit 5

# 特定のRunを表示
gh run view 12345

# Runをブラウザで表示
gh run view 12345 --web

# 失敗したRunを再実行
gh run rerun 12345

# ワークフロー一覧
gh workflow list

# ワークフローを有効化/無効化
gh workflow enable claude-pr-review.yml
gh workflow disable claude-pr-review.yml
```

## フィルタリング・検索

### PRのフィルタリング

```bash
# オープンなPRのみ
gh pr list --state open

# 自分が作成したPR
gh pr list --author @me

# 自分にアサインされたPR
gh pr list --assignee @me

# 特定のラベルが付いたPR
gh pr list --label bug

# 表示件数を制限
gh pr list --limit 10
```

### Issueのフィルタリング

```bash
# オープンなIssueのみ
gh issue list --state open

# 自分にアサインされたIssue
gh issue list --assignee @me

# 特定のラベル
gh issue list --label enhancement
```

## 便利なエイリアス

`~/.config/gh/config.yml` に追加：

```yaml
aliases:
    co: pr checkout
    pv: pr view --web
    rv: pr review
    prlist: pr list
    issues: issue list
```

使用例：
```bash
gh co 1        # gh pr checkout 1
gh pv 1        # gh pr view 1 --web
gh prlist      # gh pr list
```

## 実践例

### 例1: フィーチャーブランチからPRを作成

```bash
# 1. フィーチャーブランチを作成
git checkout -b feature/user-authentication

# 2. 作業・コミット
git add .
git commit -m "feat(auth): ユーザー認証機能を追加"

# 3. プッシュ
git push -u origin feature/user-authentication

# 4. PRを作成
gh pr create --base develop --title "feat(auth): ユーザー認証機能を追加" --body "$(cat <<'EOF'
## 概要
ユーザー認証機能を実装しました。

## 変更内容
- JWT認証の実装
- ログイン/ログアウトAPI
- 認証ミドルウェア

## テスト
- ✅ 単体テスト追加
- ✅ E2Eテスト追加
EOF
)"
```

### 例2: PRをレビューしてマージ

```bash
# 1. PRの一覧を確認
gh pr list

# 2. PR #1の詳細を確認
gh pr view 1

# 3. ブラウザで開いてコードレビュー
gh pr view 1 --web

# 4. マージ（Squash and merge）
gh pr merge 1 --squash --delete-branch
```

### 例3: GitHub Secretsを設定

```bash
# 1. 現在のSecretsを確認
gh secret list

# 2. 新しいSecretを追加
gh secret set ANTHROPIC_API_KEY
# プロンプトが表示されるので、API Keyを貼り付けてEnter
# 例: sk-ant-api03-xxxxxxxxxxxxx

# 3. 確認
gh secret list
# 出力: ANTHROPIC_API_KEY  Updated YYYY-MM-DD
```

### 例4: CI/CDの状態確認

```bash
# 1. 最新のActionsを確認
gh run list --limit 5

# 2. 特定のRunを確認
gh run view 12345

# 3. 失敗したRunを再実行
gh run rerun 12345
```

## よく使うコマンド一覧

| 操作 | コマンド |
|------|---------|
| **PR作成** | `gh pr create --base develop --title "タイトル"` |
| **PR一覧** | `gh pr list` |
| **PR確認** | `gh pr view 1` |
| **PRマージ** | `gh pr merge 1 --squash --delete-branch` |
| **PRチェックアウト** | `gh pr checkout 1` |
| **PRステータス** | `gh pr status` |
| **Issue作成** | `gh issue create --title "タイトル"` |
| **Secret設定** | `gh secret set SECRET_NAME` |
| **Secrets一覧** | `gh secret list` |
| **Actions履歴** | `gh run list` |
| **リポジトリ表示** | `gh repo view --web` |

## ヘルプの使い方

```bash
# 全般的なヘルプ
gh help

# 特定コマンドのヘルプ
gh pr --help
gh pr create --help
gh secret --help
gh issue --help
gh run --help
```

## 認証関連

### 認証状態の確認

```bash
gh auth status
```

### ログイン（必要な場合）

```bash
# 対話式でログイン
gh auth login

# ブラウザでログイン
gh auth login --web

# トークンでログイン
gh auth login --with-token < token.txt
```

### ログアウト

```bash
gh auth logout
```

## 高度な使い方

### JSON形式で出力

```bash
# PR一覧をJSON形式で取得
gh pr list --json number,title,state,author

# 特定のPRの情報をJSON形式で取得
gh pr view 1 --json title,body,state,author,createdAt
```

### GitHub APIを直接呼び出し

```bash
# APIを直接呼び出し
gh api repos/:owner/:repo/pulls

# 特定のPRのコメントを取得
gh api repos/:owner/:repo/pulls/1/comments
```

## トラブルシューティング

### 認証エラー

```bash
# 認証状態を確認
gh auth status

# 再ログイン
gh auth logout
gh auth login
```

### コマンドが見つからない

```bash
# GitHub CLIがインストールされているか確認
which gh

# バージョン確認
gh --version
```

## 参考資料

- [GitHub CLI 公式ドキュメント](https://cli.github.com/manual/)
- [GitHub CLI リポジトリ](https://github.com/cli/cli)
- [GitHub CLI チートシート](https://github.com/cli/cli/blob/trunk/docs/cheatsheet.md)

## まとめ

GitHub CLIを使うと、以下の操作がターミナルから高速に実行できます：

- ✅ PRの作成・マージ・レビュー
- ✅ Issueの作成・管理
- ✅ GitHub Secretsの設定
- ✅ GitHub Actionsの管理
- ✅ リポジトリ操作

コマンドラインでの作業効率が大幅に向上します！
