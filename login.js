#!/usr/bin/env node
/**
 * Claude OAuthログインスクリプト
 * 認証情報をcredentials.jsonに保存
 */

import { loginClaude } from './claude-oauth.js';
import { createInterface } from 'node:readline';
import { writeFile } from 'node:fs/promises';

// ユーザー入力を取得するヘルパー
function prompt(question) {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  console.log('🔐 Claude OAuth ログイン\n');

  try {
    const credentials = await loginClaude(
      // 認証URLを表示
      (url) => {
        console.log('📋 以下のURLをブラウザで開いてください:');
        console.log('\n' + url + '\n');
        console.log('💡 ログイン後、リダイレクトされたURLから認証コードをコピーしてください');
        console.log('   形式: code#state (URLの"code="の後の部分全体)\n');
      },
      // ユーザーに認証コードの入力を促す
      async () => {
        return await prompt('認証コード (code#state): ');
      }
    );

    // 認証情報をファイルに保存
    await writeFile(
      'credentials.json',
      JSON.stringify(credentials, null, 2),
      'utf-8'
    );

    console.log('\n✅ ログイン成功！');
    console.log('📁 認証情報を credentials.json に保存しました');
    console.log('\n🎉 これで Claude API を使用できます！');
    console.log('   次のコマンドを実行: npm run chat\n');
  } catch (error) {
    console.error('\n❌ エラー:', error.message);
    process.exit(1);
  }
}

main();
