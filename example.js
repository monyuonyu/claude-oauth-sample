#!/usr/bin/env node
/**
 * Claude OAuth サンプル - 基本的な使い方
 */

import { loginClaude, refreshClaudeToken } from './claude-oauth.js';
import { createClaudeClient, sendMessage } from './claude-client.js';

console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║  Claude OAuth サンプルアプリケーション                       ║
║  openclawから抽出した認証ロジック                           ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
`);

console.log('📖 使い方:\n');
console.log('  1. ログイン:       npm run login');
console.log('  2. チャット:       npm run chat');
console.log('  3. このヘルプ:     npm start\n');

console.log('🔍 詳細は README.md をご覧ください\n');

console.log('💡 基本的なコード例:\n');

console.log(`
// 1. ログイン
import { loginClaude } from './claude-oauth.js';

const credentials = await loginClaude(
  (url) => console.log('ブラウザで開く:', url),
  async () => prompt('認証コード: ')
);

// 2. トークンリフレッシュ（必要な場合）
import { refreshClaudeToken } from './claude-oauth.js';

if (Date.now() >= credentials.expires) {
  credentials = await refreshClaudeToken(credentials.refresh);
}

// 3. Claude APIクライアント作成
import { createClaudeClient, sendMessage } from './claude-client.js';

const client = createClaudeClient(credentials.access);

// 4. メッセージ送信
await sendMessage(client, 'こんにちは！');
`);

console.log('─'.repeat(60));
console.log('\n✨ まずは "npm run login" でログインしてください！\n');
