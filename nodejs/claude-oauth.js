/**
 * Anthropic (Claude Pro/Max) OAuth認証
 * openclawから抽出したロジック
 */

import { generatePKCE } from './pkce.js';

// Anthropic OAuth設定
const CLIENT_ID = '9d1c250a-e61b-44d9-88ed-5944d1962f5e';
const AUTHORIZE_URL = 'https://claude.ai/oauth/authorize';
const TOKEN_URL = 'https://console.anthropic.com/v1/oauth/token';
const REDIRECT_URI = 'https://console.anthropic.com/oauth/code/callback';
const SCOPES = 'org:create_api_key user:profile user:inference';

/**
 * Claude OAuthログインフロー
 *
 * @param {Function} onAuthUrl - 認証URLを受け取るコールバック
 * @param {Function} onPromptCode - ユーザーに認証コードの入力を求めるコールバック
 * @returns {Promise<{refresh: string, access: string, expires: number}>}
 */
export async function loginClaude(onAuthUrl, onPromptCode) {
  // 1. PKCEペアを生成
  const { verifier, challenge } = await generatePKCE();

  // 2. 認証URLを構築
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

  // 3. 認証URLをユーザーに提示
  onAuthUrl(authUrl);

  // 4. ユーザーから認証コードを取得（形式: code#state）
  const authCode = await onPromptCode();
  const splits = authCode.split('#');
  const code = splits[0];
  const state = splits[1];

  // 5. 認証コードをトークンに交換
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
    throw new Error(`トークン交換に失敗しました: ${error}`);
  }

  const tokenData = await tokenResponse.json();

  // 6. 有効期限を計算（5分のバッファを追加）
  const expiresAt = Date.now() + tokenData.expires_in * 1000 - 5 * 60 * 1000;

  // 7. 認証情報を返す
  return {
    refresh: tokenData.refresh_token,
    access: tokenData.access_token,
    expires: expiresAt,
  };
}

/**
 * リフレッシュトークンで新しいアクセストークンを取得
 *
 * @param {string} refreshToken - リフレッシュトークン
 * @returns {Promise<{refresh: string, access: string, expires: number}>}
 */
export async function refreshClaudeToken(refreshToken) {
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'refresh_token',
      client_id: CLIENT_ID,
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`トークンのリフレッシュに失敗しました: ${error}`);
  }

  const data = await response.json();

  return {
    refresh: data.refresh_token,
    access: data.access_token,
    expires: Date.now() + data.expires_in * 1000 - 5 * 60 * 1000,
  };
}

/**
 * トークンがOAuthトークンかどうかを判定
 * @param {string} apiKey - APIキー
 * @returns {boolean}
 */
export function isOAuthToken(apiKey) {
  return apiKey.includes('sk-ant-oat');
}
