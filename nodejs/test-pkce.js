#!/usr/bin/env node
/**
 * PKCE生成のテスト
 */

import { generatePKCE } from './pkce.js';

console.log('🧪 PKCE生成テスト\n');

try {
  const { verifier, challenge } = await generatePKCE();

  console.log('✅ PKCE生成成功:');
  console.log('\n📋 Verifier:');
  console.log('  長さ:', verifier.length);
  console.log('  内容:', verifier);

  console.log('\n📋 Challenge:');
  console.log('  長さ:', challenge.length);
  console.log('  内容:', challenge);

  // Base64URL形式のチェック
  const base64UrlRegex = /^[A-Za-z0-9_-]+$/;
  const verifierValid = base64UrlRegex.test(verifier);
  const challengeValid = base64UrlRegex.test(challenge);

  console.log('\n🔍 検証:');
  console.log('  Verifier形式:', verifierValid ? '✅' : '❌');
  console.log('  Challenge形式:', challengeValid ? '✅' : '❌');

  if (verifierValid && challengeValid) {
    console.log('\n✅ すべてのチェックに合格！\n');
  } else {
    console.log('\n❌ 形式エラーがあります\n');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ エラー:', error.message);
  process.exit(1);
}
