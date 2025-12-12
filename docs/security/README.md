# セキュリティ

このプロジェクトには IPA「安全なウェブサイトの作り方」準拠のセキュリティチェックが統合されています。

## ローカルでのセキュリティチェック

```bash
./scripts/security/run-security-check.sh
```

## CI/CDでの自動チェック

- GitHub Actionsで自動実行（`.github/workflows/security-check.yml`）
- PRへの自動コメント投稿
- 重大な問題があればCIを失敗

## 設定ファイル

- `.bandit` - Bandit設定（Python）
- `scripts/security/semgrep-rules/` - Semgrepカスタムルール

## 詳細

プロジェクトテンプレートの[セキュリティガイド](../../docs/security/README.md)を参照してください。
