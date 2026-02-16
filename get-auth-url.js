#!/usr/bin/env node
/**
 * 認証URLのみを生成して表示
 */

import { generatePKCE } from './pkce.js';
import { writeFile } from 'node:fs/promises';

const CLIENT_ID = '9d1c250a-e61b-44d9-88ed-5944d1962f5e';
const AUTHORIZE_URL = 'https://claude.ai/oauth/authorize';
const REDIRECT_URI = 'https://console.anthropic.com/oauth/code/callback';
const SCOPES = 'org:create_api_key user:profile user:inference';

async function main() {
  const { verifier, challenge } = await generatePKCE();

  // verifierを一時ファイルに保存
  await writeFile('.verifier.tmp', verifier, 'utf-8');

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

  console.log('\n🔐 Claude OAuth 認証URL\n');
  console.log('─'.repeat(60));
  console.log(authUrl);
  console.log('─'.repeat(60));
  console.log('\n📋 次のステップ:\n');
  console.log('1. 上記のURLをブラウザで開く');
  console.log('2. Claude Pro/Maxアカウントでログイン');
  console.log('3. アプリケーションを認証');
  console.log('4. リダイレクト後のURLをコピー');
  console.log('   例: https://console.anthropic.com/oauth/code/callback?code=ABC&state=XYZ');
  console.log('\n5. 次のコマンドで認証コードを使用:');
  console.log('   node exchange-token.js "認証コード"\n');
}

main().catch(console.error);
