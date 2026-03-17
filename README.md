# Claude OAuth サンプル 🔐

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Claude Pro/Max のサブスクリプションを使って、APIキーなしで自分のアプリから Claude を呼び出すサンプルです。

[openclaw](https://github.com/badlogic/openclaw) から抽出した OAuth 認証ロジックをベースにしています。

## ✨ 特徴

- 🔐 **Claude Pro/Max で API 相当のアクセス** - 月額固定で API 的に使える
- 🔄 **自動トークンリフレッシュ** - 期限切れを自動検出して更新
- 🤖 **Claude Code として認証** - `anthropic-beta` ヘッダーで制限緩和
- 📡 **ストリーミングレスポンス** - リアルタイムで応答を受け取る
- 🌐 **Node.js / Python 両対応**

## 📋 前提条件

- **Claude Pro または Claude Max** のサブスクリプション
- Node.js 18以上（Node.js版を使う場合）
- Python 3.8以上（Python版を使う場合）

---

## 🚀 クイックスタート

### Node.js 版

```bash
cd nodejs
npm install
```

#### 1. ログイン

```bash
npm run login
```

ブラウザで表示された URL を開いてログインし、リダイレクト後の URL から `code#state` の部分をコピーして貼り付けます。

#### 2. チャット

```bash
npm run chat
```

---

### Python 版

```bash
cd python
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

#### 1. ログイン

```bash
python login.py
```

#### 2. チャット

```bash
python chat.py
```

> **Note:** Node.js版でログイン済みの `credentials.json` はそのまま Python版でも使えます。

---

## 📁 ディレクトリ構成

```
claude-oauth-sample/
├── nodejs/
│   ├── package.json          # プロジェクト設定
│   ├── pkce.js               # PKCE生成
│   ├── claude-oauth.js       # OAuth認証・トークン管理
│   ├── claude-client.js      # Anthropic クライアント
│   ├── login.js              # ログインスクリプト
│   ├── chat.js               # チャットスクリプト
│   ├── get-auth-url.js       # 認証URL生成
│   └── exchange-token.js     # トークン交換
├── python/
│   ├── requirements.txt      # 依存関係 (anthropic)
│   ├── pkce.py               # PKCE生成
│   ├── claude_oauth.py       # OAuth認証・トークン管理
│   ├── claude_client.py      # Anthropic クライアント
│   ├── login.py              # ログインスクリプト
│   └── chat.py               # チャットスクリプト
├── .gitignore
├── LICENSE
└── README.md
```

---

## 🔐 認証フローの仕組み

### 1. PKCE 生成

```
verifier  = base64url(random(32 bytes))
challenge = base64url(sha256(verifier))
```

### 2. OAuth 認証 URL

```
https://claude.ai/oauth/authorize?
  client_id=9d1c250a-e61b-44d9-88ed-5944d1962f5e
  response_type=code
  redirect_uri=https://console.anthropic.com/oauth/code/callback
  scope=org:create_api_key user:profile user:inference
  code_challenge=[challenge]
  code_challenge_method=S256
  state=[verifier]
```

### 3. Claude Code として認証

OAuthトークン（`sk-ant-oat` で始まる）使用時に以下のヘッダーを付与することで、Claude Code クライアントとして認識され、API制限が緩和されます。

```
anthropic-beta: claude-code-20250219,oauth-2025-04-20,...
user-agent: claude-cli/2.1.2 (external, cli)
x-app: cli
```

---

## 💻 コードから使う例

### Node.js

```javascript
import { loginClaude, refreshClaudeToken } from './claude-oauth.js';
import { createClaudeClient, sendMessage } from './claude-client.js';

// ログイン
const credentials = await loginClaude(
  (url) => console.log('ブラウザで開く:', url),
  async () => prompt('認証コード (code#state): ')
);

// クライアント作成 & メッセージ送信
const client = createClaudeClient(credentials.access);
await sendMessage(client, 'こんにちは！');
```

### Python

```python
from claude_oauth import login_claude, refresh_claude_token
from claude_client import create_claude_client, send_message

# ログイン
credentials = login_claude(
    on_auth_url=lambda url: print('ブラウザで開く:', url),
    on_prompt_code=lambda: input('認証コード (code#state): ')
)

# クライアント作成 & メッセージ送信
client = create_claude_client(credentials['access'])
send_message(client, 'こんにちは！')
```

---

## ⚠️ 注意事項

### 🔒 認証情報の取り扱い

ログイン後に生成される `credentials.json` にはアクセストークンが含まれます。**他人に見せたり、公開リポジトリにアップロードしたりしないでください。** このファイルが漏洩すると、第三者があなたのアカウントで Claude を使用できてしまいます。

### ⚡ 突然使えなくなる可能性がある

このサンプルは Claude Code（公式CLI）が内部で使用している OAuth フローを利用しています。**Anthropic が仕様を変更した場合、予告なく動作しなくなる可能性があります。** 本番プロダクションへの組み込みには公式の [Anthropic API](https://docs.anthropic.com/) の利用を推奨します。

### 📜 利用規約

個人の学習・実験目的の利用を想定しています。Anthropic の [利用規約](https://www.anthropic.com/legal/aup) をご確認の上、自己責任でご使用ください。

---

## 📚 参考

- [openclaw](https://github.com/badlogic/openclaw) - 元プロジェクト
- [Anthropic API Documentation](https://docs.anthropic.com/)
- [OAuth 2.0 PKCE (RFC 7636)](https://oauth.net/2/pkce/)

## 📄 ライセンス

[MIT License](LICENSE)
