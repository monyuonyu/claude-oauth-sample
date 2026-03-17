#!/usr/bin/env node
/**
 * すべてのテストを実行
 */

import { execSync } from 'child_process';

console.log('🧪 Claude OAuth サンプル - テストスイート\n');
console.log('='.repeat(60));

const tests = [
  { name: 'PKCE生成', file: 'test-pkce.js' },
  { name: 'OAuth URL生成', file: 'test-oauth-url.js' },
  { name: 'Claudeクライアント', file: 'test-client.js' },
];

let passed = 0;
let failed = 0;

for (const test of tests) {
  console.log(`\n📝 ${test.name}:`);
  console.log('-'.repeat(60));

  try {
    execSync(`node ${test.file}`, { stdio: 'inherit' });
    passed++;
  } catch (error) {
    console.error(`❌ テスト失敗: ${test.name}`);
    failed++;
  }
}

console.log('\n' + '='.repeat(60));
console.log(`\n📊 テスト結果: ${passed}/${tests.length} 成功`);

if (failed === 0) {
  console.log('✅ すべてのテストに合格しました！\n');
} else {
  console.log(`❌ ${failed}件のテストが失敗しました\n`);
  process.exit(1);
}
