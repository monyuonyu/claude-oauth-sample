#!/usr/bin/env node
/**
 * Claude APIチャットスクリプト
 * credentials.jsonの認証情報を使用
 */

import { readFile } from 'node:fs/promises';
import { createClaudeClient, sendMessage } from './claude-client.js';
import { refreshClaudeToken } from './claude-oauth.js';
import { writeFile } from 'node:fs/promises';

async function main() {
  console.log('💬 Claude Chat (OAuth)\n');

  try {
    // 認証情報を読み込む
    const credentialsJson = await readFile('credentials.json', 'utf-8');
    let credentials = JSON.parse(credentialsJson);

    // トークンの有効期限をチェック
    if (Date.now() >= credentials.expires) {
      console.log('🔄 トークンの有効期限が切れています。リフレッシュします...');
      credentials = await refreshClaudeToken(credentials.refresh);

      // 更新された認証情報を保存
      await writeFile(
        'credentials.json',
        JSON.stringify(credentials, null, 2),
        'utf-8'
      );
      console.log('✅ トークンをリフレッシュしました\n');
    }

    // Claudeクライアントを作成
    const client = createClaudeClient(credentials.access);

    // メッセージを送信
    console.log('📤 メッセージを送信中...\n');
    console.log('─'.repeat(60));

    await sendMessage(
      client,
      'こんにちは！あなたは誰ですか？簡潔に自己紹介してください。',
      'claude-sonnet-4-5-20250929',
      true  // Claude Codeシステムプロンプトを使用
    );

    console.log('─'.repeat(60));
    console.log('\n✅ 完了！\n');

  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error('❌ credentials.json が見つかりません');
      console.error('   先にログインしてください: npm run login\n');
    } else {
      console.error('❌ エラー:', error.message);
    }
    process.exit(1);
  }
}

main();
