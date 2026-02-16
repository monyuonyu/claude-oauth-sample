#!/usr/bin/env node
/**
 * OAuth認証URL生成のテスト
 */

import { generatePKCE } from './pkce.js';

console.log('🧪 OAuth認証URL生成テスト\n');

const CLIENT_ID = '9d1c250a-e61b-44d9-88ed-5944d1962f5e';
const AUTHORIZE_URL = 'https://claude.ai/oauth/authorize';
const REDIRECT_URI = 'https://console.anthropic.com/oauth/code/callback';
const SCOPES = 'org:create_api_key user:profile user:inference';

try {
  const { verifier, challenge } = await generatePKCE();

  const authParams = new URLSearchParams({
    code: 'true',
    client_id: CLIENT_ID,
    response_type: 'code',
    redirect_uri: REDIRECT_URI,
    scope: SCOPES,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    state: verifier,
  });

  const authUrl = `${AUTHORIZE_URL}?${authParams.toString()}`;

  console.log('✅ 認証URL生成成功:\n');
  console.log(authUrl);

  console.log('\n📋 URLパラメータ:');
  authParams.forEach((value, key) => {
    if (key === 'code_challenge' || key === 'state') {
      console.log(`  ${key}: ${value.substring(0, 20)}...`);
    } else {
      console.log(`  ${key}: ${value}`);
    }
  });

  console.log('\n✅ テスト完了！\n');
} catch (error) {
  console.error('❌ エラー:', error.message);
  process.exit(1);
}
