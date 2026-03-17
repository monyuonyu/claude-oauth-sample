#!/usr/bin/env node
/**
 * Claude APIクライアント作成のテスト
 */

import { createClaudeClient } from './claude-client.js';
import { isOAuthToken } from './claude-oauth.js';

console.log('🧪 Claude APIクライアント作成テスト\n');

// テストケース1: OAuthトークン
const oauthToken = 'sk-ant-oat-01-abc123-xyz789';
console.log('📋 テスト1: OAuthトークン');
console.log('  トークン:', oauthToken);
console.log('  判定:', isOAuthToken(oauthToken) ? '✅ OAuthトークン' : '❌ 通常のAPIキー');

try {
  const client1 = createClaudeClient(oauthToken);
  console.log('  クライアント作成: ✅ 成功');
  console.log('  AuthToken設定:', client1.authToken ? '✅' : '❌');
  console.log('  ヘッダー確認:', client1.defaultHeaders['user-agent'] ? '✅' : '❌');
  console.log('  User-Agent:', client1.defaultHeaders['user-agent']);
} catch (error) {
  console.log('  クライアント作成: ❌', error.message);
}

console.log('\n📋 テスト2: 通常のAPIキー');
const normalApiKey = 'sk-ant-api03-abc123';
console.log('  トークン:', normalApiKey);
console.log('  判定:', isOAuthToken(normalApiKey) ? '✅ OAuthトークン' : '❌ 通常のAPIキー');

try {
  const client2 = createClaudeClient(normalApiKey);
  console.log('  クライアント作成: ✅ 成功');
  console.log('  APIキー設定:', client2.apiKey ? '✅' : '❌');
} catch (error) {
  console.log('  クライアント作成: ❌', error.message);
}

console.log('\n✅ すべてのテスト完了！\n');
