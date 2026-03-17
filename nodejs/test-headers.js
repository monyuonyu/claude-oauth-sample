#!/usr/bin/env node
/**
 * 送信されるヘッダーを確認
 */

import { readFile } from 'node:fs/promises';
import { createClaudeClient } from './claude-client.js';
import { isOAuthToken } from './claude-oauth.js';

async function main() {
  console.log('🔍 ヘッダー確認テスト\n');

  // 認証情報を読み込む
  const credentialsJson = await readFile('credentials.json', 'utf-8');
  const credentials = JSON.parse(credentialsJson);

  console.log('📋 トークン情報:');
  console.log('  プレフィックス:', credentials.access.substring(0, 20) + '...');
  console.log('  OAuthトークン判定:', isOAuthToken(credentials.access) ? '✅ はい' : '❌ いいえ');
  console.log('  トークン種類:', credentials.access.substring(0, 14));

  // クライアント作成
  console.log('\n🔧 クライアント作成:');
  const client = createClaudeClient(credentials.access);

  console.log('\n📤 設定されたヘッダー:');
  console.log('  BaseURL:', client.baseURL);
  console.log('  AuthToken:', client.authToken ? credentials.access.substring(0, 20) + '...' : 'なし');
  console.log('  APIKey:', client.apiKey ? client.apiKey.substring(0, 20) + '...' : 'なし');

  // デフォルトヘッダーを確認
  console.log('\n📋 デフォルトヘッダー:');
  if (client.defaultHeaders) {
    for (const [key, value] of Object.entries(client.defaultHeaders)) {
      console.log(`  ${key}: ${value}`);
    }
  }

  console.log('\n✅ 確認完了\n');
}

main().catch(console.error);
