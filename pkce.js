/**
 * PKCE (Proof Key for Code Exchange) ユーティリティ
 * Web Crypto APIを使用してNode.js環境で動作
 */

import { webcrypto } from 'node:crypto';

/**
 * バイトをbase64url文字列にエンコード
 */
function base64urlEncode(bytes) {
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return Buffer.from(binary, 'binary')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
}

/**
 * PKCEのcode_verifierとcode_challengeを生成
 * @returns {Promise<{verifier: string, challenge: string}>}
 */
export async function generatePKCE() {
  // ランダムなverifierを生成（32バイト）
  const verifierBytes = new Uint8Array(32);
  webcrypto.getRandomValues(verifierBytes);
  const verifier = base64urlEncode(verifierBytes);

  // SHA-256でchallengeを計算
  const encoder = new TextEncoder();
  const data = encoder.encode(verifier);
  const hashBuffer = await webcrypto.subtle.digest('SHA-256', data);
  const challenge = base64urlEncode(new Uint8Array(hashBuffer));

  return { verifier, challenge };
}
