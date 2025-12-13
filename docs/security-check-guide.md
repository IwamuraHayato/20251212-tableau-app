# セキュリティチェックガイド

このドキュメントでは、本プロジェクトで実施しているセキュリティチェックの仕組みと基準について説明します。

## 目次

- [概要](#概要)
- [セキュリティチェックの基準](#セキュリティチェックの基準)
- [使用ツール](#使用ツール)
- [検出される脆弱性](#検出される脆弱性)
- [ワークフローの動作](#ワークフローの動作)
- [ローカルでの実行方法](#ローカルでの実行方法)
- [検出結果の見方](#検出結果の見方)
- [よくある問題と対策](#よくある問題と対策)

---

## 概要

本プロジェクトでは、**IPA（情報処理推進機構）「安全なウェブサイトの作り方」** に準拠したセキュリティチェックを自動化しています。

### チェックのタイミング

- **Pull Request作成時**: `main`または`develop`ブランチへのPR作成時に自動実行
- **対象ファイル**: Python (`.py`) / TypeScript/JavaScript (`.ts`, `.tsx`, `.js`, `.jsx`)
- **実行環境**: GitHub Actions

### セキュリティレベル

- **重大度**: MEDIUM以上を検出
- **信頼度**: MEDIUM以上を検出
- **CI失敗条件**: Critical問題が1件以上検出された場合

---

## セキュリティチェックの基準

### IPA「安全なウェブサイトの作り方」準拠

| IPA項目 | 脆弱性の種類 | 対応ツール |
|---------|-------------|-----------|
| **1-(i)** | SQLインジェクション | Bandit, Semgrep |
| **2-(i)** | OSコマンドインジェクション | Bandit, Semgrep |
| **3-(i)** | ディレクトリトラバーサル | Semgrep |
| **4-(i)** | セッション管理の不備 | Semgrep |
| **4-(iii)** | Cookie属性の不備 | Semgrep |
| **5-(i)** | クロスサイトスクリプティング (XSS) | Bandit, Semgrep |
| **5-(ii)** | 危険なURLスキーム | Semgrep |
| **5-(iii)** | 動的コード実行 | Bandit, Semgrep |
| **6-(i)** | クロスサイトリクエストフォージェリ (CSRF) | Semgrep |
| **7-(i)** | HTTPヘッダインジェクション | Semgrep |
| **8-(i)** | メールヘッダインジェクション | Semgrep |

### 追加のセキュリティチェック項目

- 機密情報のハードコード
- 弱い暗号化アルゴリズム（MD5/SHA1）
- ソルトなしパスワードハッシュ化
- ローカルストレージへの機密情報保存
- console.logによる情報漏洩
- オープンリダイレクト
- postMessageのorigin検証欠如
- 安全でないデシリアライゼーション
- SSL/TLS検証の無効化

---

## 使用ツール

### 1. Bandit (Python専用)

**概要**: Pythonコード専用の静的セキュリティ解析ツール

**設定ファイル**: [.bandit](../.bandit)

**検出ルール数**: 40種類以上（B201-B703）

**主な検出内容**:
- SQLインジェクション（B608）
- OSコマンドインジェクション（B602-B607）
- 弱い暗号化（B303-B305, B324）
- XSS（B308, B701-B703）
- 安全でないデシリアライゼーション（B301-B302, B506）
- 安全でないプロトコル（B312, B321）
- SSL/TLS検証なし（B501-B504）
- 推測可能なランダム値（B311）

**除外ディレクトリ**:
```
/tests, /test, /.venv, /venv, /node_modules, /.git
```

### 2. Semgrep (Python + TypeScript/JavaScript)

**概要**: 多言語対応の静的解析ツール。カスタムルールでIPAガイドライン準拠チェックを実施

**設定ファイル**:
- Python: [scripts/security/semgrep-rules/ipa-python.yaml](../scripts/security/semgrep-rules/ipa-python.yaml)
- TypeScript/JavaScript: [scripts/security/semgrep-rules/ipa-typescript.yaml](../scripts/security/semgrep-rules/ipa-typescript.yaml)

**特徴**:
- カスタムルールでIPA項目と完全対応
- コンテキストを考慮した高精度な検出
- フレームワーク固有のパターン検出（Django, Flask, React, Next.js）

---

## 検出される脆弱性

### Python向け検出例

#### ❌ 危険なコード例

```python
# SQLインジェクション (IPA 1-(i))
cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")
cursor.execute("SELECT * FROM users WHERE name = '" + name + "'")

# OSコマンドインジェクション (IPA 2-(i))
subprocess.run(f"cat {filename}", shell=True)
os.system(f"rm {filepath}")

# ディレクトリトラバーサル (IPA 3-(i))
open(user_input, 'r')  # パス検証なし

# 弱いセッションID生成 (IPA 4-(i))
session_id = str(random.randint(1, 1000000))

# Cookie設定の不備 (IPA 4-(iii))
response.set_cookie("session_id", value)  # httponly, secureなし

# 動的コード実行 (IPA 5-(iii))
eval(user_input)

# 弱い暗号化
hashlib.md5(password.encode())
hashlib.sha256(password.encode()).hexdigest()  # ソルトなし

# 機密情報のハードコード
API_KEY = "sk-1234567890"
```

#### ✅ 安全なコード例

```python
# プレースホルダ使用
cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))

# リスト形式で引数を渡す
subprocess.run(["cat", filename], shell=False)

# パス検証
safe_path = BASE_DIR / os.path.basename(user_input)
safe_path.resolve().relative_to(BASE_DIR.resolve())

# 暗号学的に安全な乱数生成
session_id = secrets.token_urlsafe(32)

# 適切なCookie属性設定
response.set_cookie("session_id", value, httponly=True, secure=True, samesite="lax")

# 動的コード実行を避ける
# eval()の代わりに安全な代替手段を使用

# 強力なハッシュアルゴリズム + ソルト
from passlib.context import CryptContext
pwd_context = CryptContext(schemes=["bcrypt"])
hashed = pwd_context.hash(password)

# 環境変数から読み込み
API_KEY = os.getenv("API_KEY")
```

### TypeScript/JavaScript向け検出例

#### ❌ 危険なコード例

```typescript
// XSS (IPA 5-(i))
<div dangerouslySetInnerHTML={{__html: userInput}} />
element.innerHTML = userInput

// 危険なURLスキーム (IPA 5-(ii))
<a href={userUrl}>Link</a>  // 検証なし
window.location.href = userInput

// 動的コード実行 (IPA 5-(iii))
eval(userInput)
new Function(userInput)()
setTimeout(userInput, 1000)

// CSRF対策なし (IPA 6-(i))
<form method="POST">
  <input type="text" name="username" />
</form>

fetch('/api/data', {
  method: 'POST',
  body: JSON.stringify(data)
})

// 機密情報のハードコード
const API_KEY = "sk-1234567890"

// ローカルストレージへの機密情報保存
localStorage.setItem('token', authToken)

// postMessageのorigin検証なし
window.addEventListener('message', (event) => {
  processData(event.data)
})
```

#### ✅ 安全なコード例

```typescript
// DOMPurifyでサニタイズ
import DOMPurify from 'dompurify'
<div dangerouslySetInnerHTML={{__html: DOMPurify.sanitize(userInput)}} />

// または通常のReactレンダリング（自動エスケープ）
<div>{userInput}</div>

// URLスキーム検証
const validateUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url)
    return ['http:', 'https:'].includes(parsed.protocol)
  } catch {
    return false
  }
}

// 動的コード実行を避ける
// eval()の代わりに安全な代替手段を使用

// CSRFトークンを含む
<form method="POST">
  <input type="hidden" name="csrf_token" value={csrfToken} />
  <input type="text" name="username" />
</form>

fetch('/api/data', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-CSRF-Token': csrfToken,
  },
  body: JSON.stringify(data)
})

// 環境変数から読み込み
const API_KEY = process.env.NEXT_PUBLIC_API_KEY

// HttpOnly Cookieを使用（サーバー側で設定）
// またはサーバー側セッションで管理

// origin検証
window.addEventListener('message', (event) => {
  if (event.origin !== 'https://trusted-domain.com') {
    return
  }
  processData(event.data)
})
```

---

## ワークフローの動作

### 実行フロー

```mermaid
graph TD
    A[PR作成] --> B{変更ファイル判定}
    B -->|.py| C[Python Security Job]
    B -->|.ts/.tsx/.js/.jsx| D[TypeScript Security Job]
    C --> E[Bandit実行]
    C --> F[Semgrep Python実行]
    D --> G[Semgrep TypeScript実行]
    E --> H[結果JSON保存]
    F --> H
    G --> H
    H --> I[Security Report Job]
    I --> J[レポート生成<br/>generate-pr-comment.py]
    J --> K[PRコメント投稿]
    I --> L{Critical問題チェック<br/>check-critical-issues.py}
    L -->|Critical > 0| M[❌ CI失敗]
    L -->|Critical = 0| N[✅ CI成功]
```

### ワークフロー設定

**ファイル**: [.github/workflows/security-check.yml](../.github/workflows/security-check.yml)

**トリガー条件**:
- ブランチ: `main`, `develop`へのPull Request
- 対象ファイル:
  - Python: `**.py`
  - TypeScript/JavaScript: `**.ts`, `**.tsx`, `**.js`, `**.jsx`
  - 設定変更: `.bandit`, `scripts/security/**`, ワークフローファイル自体

**3つのジョブ**:

1. **python-security**: Pythonファイルに対してBandit + Semgrep実行
2. **typescript-security**: TypeScript/JavaScriptファイルに対してSemgrep実行
3. **security-report**: 結果を統合してPRコメント投稿、Critical問題でCI失敗

### 成果物（Artifacts）

各ジョブは以下のファイルをArtifactsとして保存（30日間保持）:

- `bandit-results.json`: Bandit検出結果（JSON形式）
- `bandit-screen.txt`: Bandit検出結果（画面表示形式）
- `semgrep-python-results.json`: Semgrep Python検出結果
- `semgrep-python-screen.txt`: Semgrep Python検出結果（画面表示）
- `semgrep-typescript-results.json`: Semgrep TypeScript検出結果
- `semgrep-typescript-screen.txt`: Semgrep TypeScript検出結果（画面表示）

---

## ローカルでの実行方法

### 前提条件

```bash
# Python 3.11+
python --version

# ツールのインストール
pip install bandit semgrep
```

### Banditの実行（Python）

```bash
# プロジェクトルートで実行
cd /path/to/20251212-tableau-app

# 全体スキャン（.bandit設定を自動読み込み）
bandit -r . -c .bandit

# JSON形式で結果を保存
bandit -r . -c .bandit -f json -o bandit-results.json

# 特定のディレクトリのみスキャン
bandit -r backend/ -c .bandit

# 重大度HIGH以上のみ表示
bandit -r . -c .bandit -ll
```

### Semgrepの実行

#### Python向け

```bash
# IPAルールでスキャン
semgrep --config scripts/security/semgrep-rules/ipa-python.yaml .

# JSON形式で結果を保存
semgrep --config scripts/security/semgrep-rules/ipa-python.yaml \
        --json --output semgrep-python-results.json .

# 特定のディレクトリのみ
semgrep --config scripts/security/semgrep-rules/ipa-python.yaml backend/
```

#### TypeScript/JavaScript向け

```bash
# IPAルールでスキャン
semgrep --config scripts/security/semgrep-rules/ipa-typescript.yaml .

# JSON形式で結果を保存
semgrep --config scripts/security/semgrep-rules/ipa-typescript.yaml \
        --json --output semgrep-typescript-results.json .

# 特定のディレクトリのみ
semgrep --config scripts/security/semgrep-rules/ipa-typescript.yaml frontend/
```

### 全ツールを一括実行

```bash
# シェルスクリプトを作成
cat > run-security-checks.sh << 'EOF'
#!/bin/bash
echo "Running Bandit..."
bandit -r . -c .bandit -f screen

echo -e "\n\nRunning Semgrep (Python)..."
semgrep --config scripts/security/semgrep-rules/ipa-python.yaml .

echo -e "\n\nRunning Semgrep (TypeScript/JavaScript)..."
semgrep --config scripts/security/semgrep-rules/ipa-typescript.yaml .
EOF

chmod +x run-security-checks.sh
./run-security-checks.sh
```

---

## 検出結果の見方

### Bandit結果の例

```
>> Issue: [B608:hardcoded_sql_expressions] Possible SQL injection vector through string-based query construction.
   Severity: Medium   Confidence: Low
   CWE: CWE-89 (https://cwe.mitre.org/data/definitions/89.html)
   More Info: https://bandit.readthedocs.io/en/1.7.5/plugins/b608_hardcoded_sql_expressions.html
   Location: backend/app/api/v1/endpoints/users.py:45:8
   44      def get_user(user_id: int):
   45          query = f"SELECT * FROM users WHERE id = {user_id}"
   46          cursor.execute(query)
```

**読み方**:
- **Issue**: 検出された問題の種類（B608: SQLインジェクション）
- **Severity**: 重大度（High/Medium/Low）
- **Confidence**: 信頼度（High/Medium/Low）
- **CWE**: 共通脆弱性タイプ（CWE-89: SQLインジェクション）
- **Location**: ファイルパスと行番号
- **コード**: 問題のあるコード部分

### Semgrep結果の例

```
[IPA 1-(i)] SQLインジェクションの脆弱性: 文字列連結でSQL文を組み立てています。
プレースホルダを使用してください。

❌ 危険: cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")
✅ 安全: cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))

  backend/app/services/user_service.py
  45 | cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")

Severity: ERROR
CWE: CWE-89
OWASP: A03:2021 - Injection
IPA Section: 1-(i)
```

**読み方**:
- **メッセージ**: 日本語での説明とIPA項目番号
- **危険な例/安全な例**: 具体的なコード例
- **ファイルパス**: 問題のある場所
- **重大度**: ERROR/WARNING
- **参照**: CWE、OWASP、IPA項目

### PRコメントの例

GitHub ActionsによってPRに自動投稿されるコメント:

```markdown
## 🔒 Security Check Results

### 📊 Summary
- **Critical Issues**: 2
- **High Severity**: 5
- **Medium Severity**: 3
- **Total Issues**: 10

### ❌ Critical Issues (Must Fix)

#### [IPA 1-(i)] SQL Injection in backend/app/api/v1/endpoints/users.py:45
**Tool**: Semgrep
**Severity**: ERROR
**Message**: 文字列連結でSQL文を組み立てています。プレースホルダを使用してください。

...

### ⚠️ Warnings

...

### ✅ Action Required
このPRをマージするには、すべてのCritical Issuesを修正してください。
```

---

## よくある問題と対策

### Q1. 誤検出（False Positive）を無視したい

#### Banditの場合

コメントで特定の行を除外:

```python
# nosec B608
cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")
```

または理由を明記:

```python
# nosec B608: user_id is validated as integer
cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")
```

#### Semgrepの場合

コメントで除外:

```python
# nosemgrep: ipa-sql-injection-string-format
cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")
```

**注意**: 誤検出の無視は慎重に行い、理由を必ずコメントに記載してください。

### Q2. テストコードで誤検出される

テストコードは除外ディレクトリに設定されていますが、追加が必要な場合:

**.bandit** に追加:

```ini
exclude_dirs = [
    '/tests',
    '/test',
    '/backend/tests',  # 追加
    ...
]
```

### Q3. サードパーティライブラリで誤検出される

`.bandit`の`exclude_dirs`に追加:

```ini
exclude_dirs = [
    ...,
    '/site-packages',
    '/lib/python',
]
```

### Q4. 特定のルールを無効化したい

**非推奨**: セキュリティルールの無効化は推奨されませんが、どうしても必要な場合:

**.bandit**:

```ini
# スキップするテスト（無効化）
skips = ['B201', 'B301']
```

**Semgrepルール**:
該当するルールを`ipa-python.yaml`または`ipa-typescript.yaml`からコメントアウト

### Q5. ローカル実行で結果が異なる

原因:
- ツールのバージョン違い
- 設定ファイルの読み込みパスの違い

対策:

```bash
# CI環境と同じバージョンを使用
pip install bandit==1.7.5 semgrep==1.45.0

# プロジェクトルートから実行
cd /path/to/project-root
bandit -r . -c .bandit
```

---

## 参考資料

### 公式ドキュメント

- **IPA「安全なウェブサイトの作り方」**: https://www.ipa.go.jp/security/vuln/websecurity/
- **Bandit公式ドキュメント**: https://bandit.readthedocs.io/
- **Semgrep公式ドキュメント**: https://semgrep.dev/docs/

### セキュリティ標準

- **OWASP Top 10**: https://owasp.org/www-project-top-ten/
- **CWE (Common Weakness Enumeration)**: https://cwe.mitre.org/

### プロジェクト内関連ファイル

- ワークフロー定義: [.github/workflows/security-check.yml](../.github/workflows/security-check.yml)
- Bandit設定: [.bandit](../.bandit)
- Semgrep Python ルール: [scripts/security/semgrep-rules/ipa-python.yaml](../scripts/security/semgrep-rules/ipa-python.yaml)
- Semgrep TypeScript ルール: [scripts/security/semgrep-rules/ipa-typescript.yaml](../scripts/security/semgrep-rules/ipa-typescript.yaml)
- レポート生成スクリプト: [scripts/security/generate-pr-comment.py](../scripts/security/generate-pr-comment.py)
- Critical問題チェック: [scripts/security/check-critical-issues.py](../scripts/security/check-critical-issues.py)

---

## 更新履歴

- **2025-12-14**: 初版作成
