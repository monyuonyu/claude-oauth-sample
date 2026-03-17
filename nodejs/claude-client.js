/**
 * Claude APIクライアント（OAuth対応）
 * Claude Codeとして認証してAPI制限を緩和
 */

import Anthropic from '@anthropic-ai/sdk';
import { isOAuthToken } from './claude-oauth.js';

// Claude Codeのバージョンとツール名
const CLAUDE_CODE_VERSION = '2.1.2';
const CLAUDE_CODE_SYSTEM_PROMPT = "You are Claude Code, Anthropic's official CLI for Claude.";

/**
 * Claude APIクライアントを作成
 * OAuthトークンの場合はClaude Codeとして認証
 *
 * @param {string} apiKey - アクセストークン
 * @param {string} [baseUrl] - ベースURL（デフォルト: https://api.anthropic.com）
 * @returns {Anthropic}
 */
export function createClaudeClient(apiKey, baseUrl = 'https://api.anthropic.com') {
  // OAuthトークンの場合
  if (isOAuthToken(apiKey)) {
    console.log('🔐 OAuthトークンを検出 - Claude Codeとして認証します');

    return new Anthropic({
      apiKey: null,
      authToken: apiKey,  // Bearer認証を使用
      baseURL: baseUrl,
      dangerouslyAllowBrowser: true,
      defaultHeaders: {
        'accept': 'application/json',
        'anthropic-dangerous-direct-browser-access': 'true',
        'anthropic-beta': 'claude-code-20250219,oauth-2025-04-20,fine-grained-tool-streaming-2025-05-14,interleaved-thinking-2025-05-14',
        'user-agent': `claude-cli/${CLAUDE_CODE_VERSION} (external, cli)`,
        'x-app': 'cli',
      },
    });
  }

  // 通常のAPIキーの場合
  console.log('🔑 通常のAPIキーを使用');
  return new Anthropic({
    apiKey,
    baseURL: baseUrl,
    dangerouslyAllowBrowser: true,
    defaultHeaders: {
      'accept': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true',
      'anthropic-beta': 'fine-grained-tool-streaming-2025-05-14,interleaved-thinking-2025-05-14',
    },
  });
}

/**
 * Claude APIでメッセージを送信（ストリーミング）
 *
 * @param {Anthropic} client - Claudeクライアント
 * @param {string} message - ユーザーメッセージ
 * @param {string} model - モデル名（デフォルト: claude-sonnet-4-5-20250929）
 * @param {boolean} useClaudeCodePrompt - Claude Codeシステムプロンプトを使用するか
 * @returns {Promise<string>}
 */
export async function sendMessage(
  client,
  message,
  model = 'claude-sonnet-4-5-20250929',
  useClaudeCodePrompt = true
) {
  const params = {
    model,
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: message,
      },
    ],
  };

  // OAuthトークン使用時はClaude Codeのシステムプロンプトを追加
  if (useClaudeCodePrompt) {
    params.system = [
      {
        type: 'text',
        text: CLAUDE_CODE_SYSTEM_PROMPT,
      },
    ];
  }

  let fullResponse = '';

  const stream = await client.messages.stream(params);

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      const text = event.delta.text;
      process.stdout.write(text);
      fullResponse += text;
    }
  }

  console.log('\n');
  return fullResponse;
}
