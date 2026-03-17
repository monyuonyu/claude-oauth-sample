#!/usr/bin/env node
/**
 * 認証コードをトークンに交換
 */

import { readFile, writeFile } from 'node:fs/promises';

const CLIENT_ID = '9d1c250a-e61b-44d9-88ed-5944d1962f5e';
const TOKEN_URL = 'https://console.anthropic.com/v1/oauth/token';
const REDIRECT_URI = 'https://console.anthropic.com/oauth/code/callback';

async function main() {
  const authCodeInput = process.argv[2];

  if (!authCodeInput) {
    console.error('❌ エラー: 認証コードを指定してください');
    console.error('使い方: node exchange-token.js "code#state"');
    console.error('または: node exchange-token.js "完全なリダイレクトURL"');
    process.exit(1);
  }

  // URLから認証コードを抽出
  let code, state;

  if (authCodeInput.includes('http')) {
    // 完全なURLの場合
    const url = new URL(authCodeInput);
    code = url.searchParams.get('code');
    state = url.searchParams.get('state');
  } else if (authCodeInput.includes('#')) {
    // code#state形式の場合
    [code, state] = authCodeInput.split('#');
  } else {
    console.error('❌ エラー: 無効な形式です');
    console.error('形式: "code#state" または 完全なリダイレクトURL');
    process.exit(1);
  }

  if (!code || !state) {
    console.error('❌ エラー: codeまたはstateが見つかりません');
    process.exit(1);
  }

  console.log('\n🔄 トークン交換中...\n');

  // verifierを読み込む
  const verifier = await readFile('.verifier.tmp', 'utf-8');

  // トークンを交換
  const tokenResponse = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      grant_type: 'authorization_code',
      client_id: CLIENT_ID,
      code: code,
      state: state,
      redirect_uri: REDIRECT_URI,
      code_verifier: verifier,
    }),
  });

  if (!tokenResponse.ok) {
    const error = await tokenResponse.text();
    console.error('❌ トークン交換に失敗しました:', error);
    process.exit(1);
  }

  const tokenData = await tokenResponse.json();

  // 有効期限を計算
  const expiresAt = Date.now() + tokenData.expires_in * 1000 - 5 * 60 * 1000;

  const credentials = {
    refresh: tokenData.refresh_token,
    access: tokenData.access_token,
    expires: expiresAt,
  };

  // 認証情報を保存
  await writeFile('credentials.json', JSON.stringify(credentials, null, 2), 'utf-8');

  console.log('✅ ログイン成功！\n');
  console.log('📁 認証情報を credentials.json に保存しました\n');
  console.log('🎉 これで Claude API を使用できます！');
  console.log('   次のコマンドを実行: npm run chat\n');

  // 一時ファイルを削除
  await import('fs/promises').then(fs => fs.unlink('.verifier.tmp').catch(() => {}));
}

main().catch(console.error);
