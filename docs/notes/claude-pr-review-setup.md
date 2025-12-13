# Claude PR Review セットアップガイド

作成日: 2024-12-13

## 概要

このプロジェクトでは、GitHub ActionsでAnthropic Claude Code Actionを使用した自動コードレビューを設定しています。

## API Keyについて

### ❌ 使えないもの

- **ChatGPT Plus**: API Keyは提供されない（月額$20のサブスクリプション）
- **OpenAI API Key**: Claude Code Actionでは使用不可（OpenAI用とAnthropic用は別物）

### ✅ 必要なもの

**Anthropic Claude API Key**
- 取得先: https://console.anthropic.com/settings/keys
- 形式: `sk-ant-api03-...`
- 料金: 従量課金制（使った分だけ）
  - Claude Sonnet: 入力 $3/1M tokens, 出力 $15/1M tokens
  - 詳細: https://www.anthropic.com/pricing

## セットアップ手順

### 1. Anthropic API Keyを取得

```bash
# ブラウザで以下にアクセス
https://console.anthropic.com/settings/keys
```

1. Anthropic Consoleにログイン
2. 「API Keys」セクションに移動
3. 「Create Key」をクリック
4. キーをコピー（一度しか表示されません）

### 2. GitHubリポジトリのSecretsに設定

#### GitHub CLI（推奨）

```bash
gh secret set ANTHROPIC_API_KEY
# プロンプトが表示されたら、API Keyを貼り付けてEnter
```

#### GitHub Web UI

1. リポジトリページを開く: https://github.com/IwamuraHayato/20251212-tableau-app
2. **Settings** タブをクリック
3. 左サイドバーで **Secrets and variables** → **Actions** を選択
4. **New repository secret** ボタンをクリック
5. 以下を入力：
   - **Name**: `ANTHROPIC_API_KEY`
   - **Secret**: （コピーしたAPI Key）
6. **Add secret** をクリック

### 3. 設定確認

```bash
# Secretsの一覧を確認
gh secret list
```

## 現在の設定

### API Key未設定でもエラーにならない

ワークフローファイル（`.github/workflows/claude-pr-review.yml`）は、API Keyが未設定でも正常動作するように設定済み：

```yaml
- name: Check API Key
  id: check-key
  run: |
    if [ -z "${{ secrets.ANTHROPIC_API_KEY }}" ]; then
      echo "has_key=false" >> $GITHUB_OUTPUT
    else
      echo "has_key=true" >> $GITHUB_OUTPUT
    fi

- name: Skip if no API key
  if: steps.check-key.outputs.has_key == 'false'
  run: |
    echo "ANTHROPIC_API_KEY not configured, skipping Claude review"
    exit 0  # エラーではなく正常終了
```

### 動作モード

| API Key | 動作 |
|---------|------|
| ✅ 設定済み | Claude Code Actionが自動レビュー |
| ❌ 未設定 | ワークフローはスキップ（エラーなし） |

## Anthropic Claude Code Action の機能

### 公式サポートの優位性

| 項目 | Anthropic Claude（公式） | OpenAI GPT（サードパーティ） |
|------|------------------------|---------------------------|
| 公式Action | ✅ `anthropics/claude-code-action@beta` | ❌ 公式なし |
| メンテナンス | ✅ Anthropic公式 | ⚠️ コミュニティ依存 |
| 信頼性 | ✅ 高い | ⚠️ 中程度 |
| ドキュメント | ✅ 充実 | ⚠️ バラバラ |

### コードレビュー特化機能

#### 1. 対話的レビュー

```yaml
trigger_phrase: "@claude"  # PRコメントで「@claude」と書くと再レビュー
```

PRに以下のようにコメントすると、Claudeが応答：
```
@claude この部分のパフォーマンスを詳しくレビューしてください
```

#### 2. 自動差分検出

```yaml
- name: Get changed files and latest commit
  run: |
    # 変更されたファイルのみを自動検出
    git diff --name-only $BASE_SHA $HEAD_SHA
```

#### 3. 重複レビュー防止

```yaml
- name: Check if already reviewed
  run: |
    # コミットハッシュで既存レビューをチェック
    if echo "$COMMENTS" | grep -q "Commit: $LATEST_COMMIT"; then
      echo "already_reviewed=true"
    fi
```

#### 4. 長いコンテキスト

- **Claude Sonnet**: 200K tokens（約15万行のコード）
- **GPT-4**: 128K tokens（Claudeより短い）

### ワークフロー

```
1. PR作成/更新
   ↓
2. Claude Code Actionが起動
   ↓
3. API Keyチェック（未設定ならスキップ）
   ↓
4. 変更ファイルを自動検出
   ↓
5. 既存レビューをチェック（重複防止）
   ↓
6. Claudeがコードをレビュー
   ↓
7. PRにコメント投稿
   ↓
8. "@claude" でインタラクティブに追加質問可能
```

## 機能比較表

| 機能 | Anthropic Claude（公式） | OpenAI（サードパーティ） |
|------|------------------------|------------------------|
| PRコメント投稿 | ✅ | ✅ |
| 差分の自動検出 | ✅ | ⚠️ (実装による) |
| コミット追跡 | ✅ | ❌ |
| 重複レビュー防止 | ✅ | ❌ |
| 対話的レビュー | ✅ `@claude` | ❌ |
| カスタムプロンプト | ✅ | ⚠️ (限定的) |
| 長文コンテキスト | ✅ 200K tokens | ⚠️ 128K tokens |
| 公式サポート | ✅ | ❌ |
| メンテナンス | ✅ 定期更新 | ⚠️ 不安定 |

## 使用例

### 基本的な使い方

1. PRを作成すると、自動的にClaude Code Actionが起動
2. 変更されたコードをレビュー
3. PRにレビューコメントを投稿

### インタラクティブレビュー

PRのコメント欄に以下のように書く：

```
@claude この関数のパフォーマンスを改善する方法を提案してください
```

```
@claude セキュリティ上の問題がないか確認してください
```

```
@claude このコードのテストケースを提案してください
```

### カスタムプロンプト設定

ワークフローファイル（`.github/workflows/claude-pr-review.yml`）で設定：

```yaml
direct_prompt: |
  You are a helpful assistant that reviews code changes in a pull request.
  Review the code changes and provide feedback in Japanese, referencing @docs/dev/REVIEW.md.

  Focus only on the changes in the latest commit(s) and avoid repeating previous review comments.
  If the changes are minimal or cosmetic, provide a brief acknowledgment.

  Always include the commit hash in your review comment for tracking purposes.
  Format: "Commit: {commit_hash}"
```

## トラブルシューティング

### API Keyが設定されているか確認

```bash
gh secret list
# ANTHROPIC_API_KEY が表示されればOK
```

### ワークフローログの確認

1. GitHubリポジトリの「Actions」タブを開く
2. 失敗したワークフローをクリック
3. ログを確認

### よくあるエラー

#### エラー: "Environment variable validation failed"

**原因**: `ANTHROPIC_API_KEY` が未設定

**解決策**:
- 現在の設定では自動スキップされるので問題なし
- 使用する場合は、GitHubのSecretsに設定

#### エラー: "Rate limit exceeded"

**原因**: APIリクエストが多すぎる

**解決策**:
- Anthropic Consoleで使用状況を確認
- 必要に応じてレート制限を調整

## 参考資料

- [Anthropic Claude API Documentation](https://docs.anthropic.com/)
- [Claude Code Action GitHub](https://github.com/anthropics/claude-code-action)
- [Anthropic Pricing](https://www.anthropic.com/pricing)
- [GitHub Actions Secrets](https://docs.github.com/en/actions/security-guides/encrypted-secrets)

## 注意事項

⚠️ **重要**:
- API Keyは機密情報です。**絶対にコードやコミットに含めないでください**
- GitHub Secretsに保存することで、安全に使用できます
- API使用には料金がかかります（従量課金制）
- Claude Sonnet使用時の目安: 1,000リクエスト/月 ≈ $5-10程度

## 代替案

### オプション1: API Key設定なしで使用（現在の設定）

**メリット**:
- 設定不要
- エラーなし
- 後で必要になったら追加可能

**デメリット**:
- 自動レビューは動作しない

### オプション2: Claude PR Reviewを無効化

将来的にも使わない場合：

```bash
git mv .github/workflows/claude-pr-review.yml .github/workflows/claude-pr-review.yml.disabled
git commit -m "chore(ci): Claude PR Reviewを無効化"
```

### オプション3: 代替のレビューツール

- **Dependabot**: 依存関係の自動更新（無料）
- **CodeQL**: セキュリティスキャン（GitHub公式、無料）
- **SonarCloud**: コード品質分析（オープンソースは無料）

## まとめ

- ✅ 現在の設定では、API Key未設定でもエラーにならない
- ✅ 開発は通常通り進められる
- ✅ 必要になったらいつでもAPI Keyを追加できる
- ✅ Anthropic Claude Code Actionは、コードレビュー専用の強力なツール
- ⚠️ OpenAI APIキーでは動作しない（Anthropic専用）
