# プロジェクトメモ

このディレクトリには、開発中の重要なメモや参考情報を保存しています。

## メモ一覧

### セットアップ・設定

- [claude-pr-review-setup.md](claude-pr-review-setup.md) - Claude PR Reviewの設定ガイド
  - API Keyの取得方法
  - GitHub Secretsの設定手順
  - Anthropic vs OpenAIの機能比較
  - トラブルシューティング

## メモの追加方法

新しいメモを追加する場合は、このディレクトリに `.md` ファイルを作成し、上記のリストに追記してください。

### 命名規則

- **設定関連**: `{ツール名}-setup.md` (例: `tableau-setup.md`)
- **開発メモ**: `{日付}-{内容}.md` (例: `2024-12-13-api-design.md`)
- **技術調査**: `{技術名}-research.md` (例: `nextjs-app-router-research.md`)

### テンプレート

```markdown
# タイトル

作成日: YYYY-MM-DD
更新日: YYYY-MM-DD

## 概要

（メモの概要を簡潔に記述）

## 詳細

（詳細な内容）

## 参考資料

- [リンク名](URL)

## まとめ・次のアクション

（まとめと今後のアクション）
```

## 注意事項

- ⚠️ **機密情報は含めないでください**（API Key、パスワードなど）
- ✅ 開発に役立つ情報を積極的に記録
- ✅ 日付と更新履歴を明記
- ✅ 参考リンクを含める
