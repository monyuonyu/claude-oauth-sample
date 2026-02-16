# Claude OAuth Sample Application 🔐

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node-%3E%3D18-brightgreen)](https://nodejs.org/)

A sample application to access the Claude API using your Claude Pro/Max subscription quota.

This project uses OAuth authentication logic extracted from [openclaw](https://github.com/badlogic/openclaw).

**English** | [日本語](README_JP.md)

## ✨ Features

- 🔐 **Claude Pro/Max OAuth Authentication** - Secure login with PKCE flow
- 🔄 **Automatic Token Refresh** - Auto-detect and renew expired tokens
- 🤖 **Authenticate as Claude Code** - Relaxed API restrictions
- 📡 **Streaming Responses** - Real-time response streaming
- 🌐 **Full Japanese Support** - Questions and responses in Japanese

## 🎯 Verified

✅ All core features have been actually tested:

- PKCE generation (SHA-256 hash)
- OAuth authentication flow
- Token exchange & refresh
- Claude API connection
- Streaming message transmission

## 📋 Prerequisites

- **Node.js** 18 or higher
- **Claude Pro or Claude Max** subscription

## 🚀 Quick Start

### 1. Installation

```bash
git clone https://github.com/yourusername/claude-oauth-sample.git
cd claude-oauth-sample
npm install
```

### 2. Login

```bash
# Generate authentication URL
node get-auth-url.js
```

Open the displayed URL in your browser and log in with your Claude Pro/Max account.

### 3. Get Token

Copy the redirect URL and run:

```bash
# Method 1: Use complete URL
node exchange-token.js "https://console.anthropic.com/oauth/code/callback?code=XXXXX&state=YYYYY"

# Method 2: Use code#state format
node exchange-token.js "XXXXX#YYYYY"
```

### 4. Start Chatting

```bash
npm run chat
```

## 📚 Usage Examples

### Basic Usage

```javascript
import { loginClaude, refreshClaudeToken } from './claude-oauth.js';
import { createClaudeClient, sendMessage } from './claude-client.js';

// 1. Login
const credentials = await loginClaude(
  (url) => console.log('Open in browser:', url),
  async () => prompt('Auth code: ')
);

// 2. Refresh token (if needed)
if (Date.now() >= credentials.expires) {
  credentials = await refreshClaudeToken(credentials.refresh);
}

// 3. Create Claude API client
const client = createClaudeClient(credentials.access);

// 4. Send message
await sendMessage(client, 'Hello!');
```

### Custom Messages

```bash
node test-message.js "Your message here"
```

### Programmatic Usage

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

## 🔐 How Authentication Works

### 1. PKCE Generation

```javascript
// Generate random 32-byte verifier
const verifier = base64url(randomBytes(32));

// Compute challenge with SHA-256
const challenge = base64url(sha256(verifier));
```

### 2. OAuth Authorization URL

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

### 3. Token Exchange

```javascript
POST https://console.anthropic.com/v1/oauth/token
{
  "grant_type": "authorization_code",
  "client_id": "9d1c250a-e61b-44d9-88ed-5944d1962f5e",
  "code": "[auth code]",
  "state": "[state]",
  "redirect_uri": "https://console.anthropic.com/oauth/code/callback",
  "code_verifier": "[verifier]"
}
```

### 4. Claude Code Authentication

When using OAuth tokens (starting with `sk-ant-oat`), the following headers are automatically added:

```javascript
{
  "anthropic-beta": "claude-code-20250219,oauth-2025-04-20,...",
  "user-agent": "claude-cli/2.1.2 (external, cli)",
  "x-app": "cli"
}
```

System prompt is also auto-inserted:

```
"You are Claude Code, Anthropic's official CLI for Claude."
```

This **relaxes API restrictions** when using Claude Pro/Max subscription quota.

## 📁 File Structure

```
claude-oauth-sample/
├── package.json              # Project configuration
├── pkce.js                   # PKCE generation utility
├── claude-oauth.js           # OAuth authentication logic
├── claude-client.js          # Claude API client
├── get-auth-url.js           # Auth URL generator
├── exchange-token.js         # Token exchange
├── login.js                  # Interactive login
├── chat.js                   # Chat execution
├── test-message.js           # Custom message sender
├── example.js                # Usage guide
├── README.md                 # Documentation (English)
├── README_JP.md              # Documentation (Japanese)
├── LICENSE                   # MIT License
└── .gitignore                # Git ignore settings
```

## 🧪 Testing

Run automated tests:

```bash
node run-tests.js
```

Test items:
- ✅ PKCE generation
- ✅ OAuth URL construction
- ✅ Claude client creation
- ✅ OAuth token detection

## 🔑 Key Implementation Points

### OAuth Token Detection

```javascript
function isOAuthToken(apiKey) {
  return apiKey.includes('sk-ant-oat');
}
```

### Claude Code Headers

When using OAuth tokens, the following headers are required:

```javascript
{
  'anthropic-beta': 'claude-code-20250219,oauth-2025-04-20,fine-grained-tool-streaming-2025-05-14,interleaved-thinking-2025-05-14',
  'user-agent': 'claude-cli/2.1.2 (external, cli)',
  'x-app': 'cli'
}
```

### System Prompt

```javascript
{
  type: 'text',
  text: "You are Claude Code, Anthropic's official CLI for Claude."
}
```

## ⚠️ Important Notes

### Security

1. **Credential Management**
   - `credentials.json` contains sensitive information
   - Included in `.gitignore`
   - Never commit to public repositories

2. **Token Expiration**
   - Access tokens expire after a certain period
   - Automatically refreshed
   - Re-login required if refresh token also expires

### Terms of Service

- Use in accordance with Anthropic's terms of service
- Claude Pro/Max subscription required
- For commercial use, check Anthropic's terms

## 🛠️ Troubleshooting

### Token Exchange Error

```bash
❌ Token exchange failed
```

**Solution:**
- Verify auth code is correct
- Auth code is valid only once (re-login required)
- Check `code#state` format is correct

### API Connection Error

```bash
❌ API call failed
```

**Solution:**
- Check if `credentials.json` exists
- Verify token expiration
- Check network connection

## 📚 References

- [Anthropic API Documentation](https://docs.anthropic.com/)
- [OAuth 2.0 PKCE (RFC 7636)](https://oauth.net/2/pkce/)
- [openclaw](https://github.com/badlogic/openclaw) - Original project
- [Claude Code](https://claude.ai/code) - Official CLI

## 🤝 Contributing

Pull requests are welcome!

1. Fork this repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add some amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open pull request

## 📄 License

[MIT License](LICENSE) - Free to use, modify, and distribute

## 🙏 Acknowledgments

This project uses OAuth authentication logic extracted from [openclaw](https://github.com/badlogic/openclaw).

## ⭐ Star

If this project helped you, please give it a star!

---

Made with ❤️ for Claude Code users
