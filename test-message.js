#!/usr/bin/env node
/**
 * カスタムメッセージでテスト
 */

import { readFile } from 'node:fs/promises';
import { createClaudeClient, sendMessage } from './claude-client.js';
import { refreshClaudeToken } from './claude-oauth.js';
import { writeFile } from 'node:fs/promises';

const message = process.argv[2] || 'こんにちは！簡単な自己紹介をしてください。';

async function main() {
  console.log('💬 Claude Chat - カスタムメッセージ\n');

  // 認証情報を読み込む
  const credentialsJson = await readFile('credentials.json', 'utf-8');
  let credentials = JSON.parse(credentialsJson);

  // トークンの有効期限をチェック
  if (Date.now() >= credentials.expires) {
    console.log('🔄 トークンをリフレッシュ中...');
    credentials = await refreshClaudeToken(credentials.refresh);
    await writeFile('credentials.json', JSON.stringify(credentials, null, 2), 'utf-8');
    console.log('✅ リフレッシュ完了\n');
  }

  // Claudeクライアントを作成
  const client = createClaudeClient(credentials.access);

  console.log('📤 送信メッセージ:', message);
  console.log('\n' + '─'.repeat(60) + '\n');

  await sendMessage(client, message, 'claude-sonnet-4-5-20250929', true);

  console.log('─'.repeat(60) + '\n');
}

main().catch(console.error);
