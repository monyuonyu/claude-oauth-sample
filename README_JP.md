# Claude OAuth サンプルアプリケーション 🔐

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)

Claude Pro/Max のサブスクリプション枠を使用して API アクセスするサンプルアプリケーションです。

[openclaw](https://github.com/badlogic/openclaw) から抽出した OAuth 認証ロジックを使用しています。

[English](README.md) | **日本語**

## ✨ 特徴

- 🔐 **Claude Pro/Max OAuth認証** - PKCE フローで安全にログイン
- 🔄 **自動トークンリフレッシュ** - 期限切れを自動検出して更新
- 🤖 **Claude Code として認証** - API制限緩和
- 📡 **ストリーミングレスポンス** - リアルタイムで応答を取得
- 🌐 **日本語完全対応** - 日本語での質問・応答に対応

## 🎯 動作確認済み

✅ すべてのコア機能が実際にテスト済みです：

- PKCE生成（SHA-256ハッシュ）
- OAuth認証フロー
- トークン交換・リフレッシュ
- Claude API接続
- ストリーミングメッセージ送受信

## 📋 前提条件

- **Node.js** 18以上
- **Claude Pro または Claude Max** のサブスクリプション

## 🚀 クイックスタート

### 1. インストール

```bash
git clone https://github.com/yourusername/claude-oauth-sample.git
cd claude-oauth-sample
npm install
```

### 2. ログイン

```bash
# 認証URLを生成
node get-auth-url.js
```

表示されたURLをブラウザで開き、Claude Pro/Maxアカウントでログインします。

### 3. トークンを取得

リダイレクト後のURLをコピーして：

```bash
# 方法1: 完全なURLを使用
node exchange-token.js "https://console.anthropic.com/oauth/code/callback?code=XXXXX&state=YYYYY"

# 方法2: code#state形式
node exchange-token.js "XXXXX#YYYYY"
```

### 4. チャット開始

```bash
npm run chat
```

## 📚 使用例

### 基本的な使い方

```javascript
import { loginClaude, refreshClaudeToken } from './claude-oauth.js';
import { createClaudeClient, sendMessage } from './claude-client.js';

// 1. ログイン
const credentials = await loginClaude(
  (url) => console.log('ブラウザで開く:', url),
  async () => prompt('認証コード: ')
);

// 2. トークンリフレッシュ（必要な場合）
if (Date.now() >= credentials.expires) {
  credentials = await refreshClaudeToken(credentials.refresh);
}

// 3. Claude APIクライアント作成
const client = createClaudeClient(credentials.access);

// 4. メッセージ送信
await sendMessage(client, 'こんにちは！');
```

### カスタムメッセージ

```bash
node test-message.js "あなたのメッセージ"
```

### プログラムから使用

```javascript
import Anthropic from '@anthropic-ai/sdk';
import { createClaudeClient } from './claude-client.js';

const client = createClaudeClient(accessToken);

const stream = await client.messages.stream({
  model: 'claude-sonnet-4-5-20250929',
  max_tokens: 4096,
  system: [
    {
      type: 'text',
      text: "You are Claude Code, Anthropic's official CLI for Claude."
    }
  ],
  messages: [
    {
      role: 'user',
      content: 'Hello!'
    }
  ]
});

for await (const event of stream) {
  if (event.type === 'content_block_delta') {
    process.stdout.write(event.delta.text);
  }
}
```

## 🔐 認証フローの仕組み

### 1. PKCE生成

```javascript
// 32バイトのランダムなverifierを生成
const verifier = base64url(randomBytes(32));

// SHA-256でchallengeを計算
const challenge = base64url(sha256(verifier));
```

### 2. OAuth認証URL

```
https://claude.ai/oauth/authorize?
  client_id=9d1c250a-e61b-44d9-88ed-5944d1962f5e&
  response_type=code&
  redirect_uri=https://console.anthropic.com/oauth/code/callback&
  scope=org:create_api_key user:profile user:inference&
  code_challenge=[challenge]&
  code_challenge_method=S256&
  state=[verifier]
```

### 3. トークン交換

```javascript
POST https://console.anthropic.com/v1/oauth/token
{
  "grant_type": "authorization_code",
  "client_id": "9d1c250a-e61b-44d9-88ed-5944d1962f5e",
  "code": "[認証コード]",
  "state": "[state]",
  "redirect_uri": "https://console.anthropic.com/oauth/code/callback",
  "code_verifier": "[verifier]"
}
```

### 4. Claude Code認証

OAuthトークン（`sk-ant-oat` で始まる）を使用すると、以下のヘッダーが自動的に追加されます：

```javascript
{
  "anthropic-beta": "claude-code-20250219,oauth-2025-04-20,...",
  "user-agent": "claude-cli/2.1.2 (external, cli)",
  "x-app": "cli"
}
```

システムプロンプトも自動挿入：

```
"You are Claude Code, Anthropic's official CLI for Claude."
```

これにより、**Claude Pro/Maxのサブスクリプション枠でAPI制限が緩和**されます。

## 📁 ファイル構成

```
claude-oauth-sample/
├── package.json              # プロジェクト設定
├── pkce.js                   # PKCE生成ユーティリティ
├── claude-oauth.js           # OAuth認証ロジック
├── claude-client.js          # Claude APIクライアント
├── get-auth-url.js           # 認証URL生成
├── exchange-token.js         # トークン交換
├── login.js                  # 対話型ログイン
├── chat.js                   # チャット実行
├── test-message.js           # カスタムメッセージ送信
├── example.js                # 使い方ガイド
├── README.md                 # ドキュメント（英語）
├── README_JP.md              # ドキュメント（日本語）
├── LICENSE                   # MITライセンス
└── .gitignore                # Git除外設定
```

## 🧪 テスト

自動テストを実行：

```bash
node run-tests.js
```

テスト項目：
- ✅ PKCE生成
- ✅ OAuth URL構築
- ✅ Claudeクライアント作成
- ✅ OAuthトークン検出

## 🔑 重要な実装ポイント

### OAuthトークンの識別

```javascript
function isOAuthToken(apiKey) {
  return apiKey.includes('sk-ant-oat');
}
```

### Claude Code ヘッダー

OAuthトークン使用時は、以下のヘッダーが必須です：

```javascript
{
  'anthropic-beta': 'claude-code-20250219,oauth-2025-04-20,fine-grained-tool-streaming-2025-05-14,interleaved-thinking-2025-05-14',
  'user-agent': 'claude-cli/2.1.2 (external, cli)',
  'x-app': 'cli'
}
```

### システムプロンプト

```javascript
{
  type: 'text',
  text: "You are Claude Code, Anthropic's official CLI for Claude."
}
```

## ⚠️ 注意事項

### セキュリティ

1. **認証情報の管理**
   - `credentials.json` は機密情報です
   - `.gitignore` に含まれています
   - 絶対に公開リポジトリにコミットしないでください

2. **トークンの有効期限**
   - アクセストークンは一定時間で期限切れになります
   - 自動的にリフレッシュされます
   - リフレッシュトークンも期限切れの場合は再ログインが必要です

### 利用規約

- Anthropicの利用規約に従って使用してください
- Claude Pro/Maxのサブスクリプションが必要です
- 商用利用の場合は、Anthropicの規約を確認してください

## 🛠️ トラブルシューティング

### トークン交換エラー

```bash
❌ トークン交換に失敗しました
```

**解決方法：**
- 認証コードが正しいか確認
- 認証コードは1回のみ有効（再度ログインが必要）
- `code#state` の形式が正しいか確認

### API接続エラー

```bash
❌ API呼び出しに失敗しました
```

**解決方法：**
- `credentials.json` が存在するか確認
- トークンの有効期限を確認
- ネットワーク接続を確認

## 📚 参考資料

- [Anthropic API Documentation](https://docs.anthropic.com/)
- [OAuth 2.0 PKCE (RFC 7636)](https://oauth.net/2/pkce/)
- [openclaw](https://github.com/badlogic/openclaw) - 元のプロジェクト
- [Claude Code](https://claude.ai/code) - 公式CLI

## 🤝 貢献

プルリクエストを歓迎します！

1. このリポジトリをフォーク
2. フィーチャーブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add some amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを開く

## 📄 ライセンス

[MIT License](LICENSE) - 自由に使用・修正・配布できます

## 🙏 謝辞

このプロジェクトは [openclaw](https://github.com/badlogic/openclaw) から抽出したOAuth認証ロジックを使用しています。

## ⭐ スター

このプロジェクトが役に立った場合は、スターをつけてください！

---

Made with ❤️ for Claude Code users
