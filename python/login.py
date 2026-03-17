#!/usr/bin/env python3
"""
Claude OAuthログインスクリプト
認証情報をcredentials.jsonに保存
"""

import json
from claude_oauth import login_claude


def main():
    print('🔐 Claude OAuth ログイン\n')

    try:
        credentials = login_claude(
            on_auth_url=lambda url: print(
                '📋 以下のURLをブラウザで開いてください:\n\n'
                + url
                + '\n\n💡 ログイン後、リダイレクトされたURLから認証コードをコピーしてください\n'
                '   形式: code#state (URLの"code="の後の部分全体)\n'
            ),
            on_prompt_code=lambda: input('認証コード (code#state): ').strip(),
        )

        with open('credentials.json', 'w', encoding='utf-8') as f:
            json.dump(credentials, f, indent=2, ensure_ascii=False)

        print('\n✅ ログイン成功！')
        print('📁 認証情報を credentials.json に保存しました')
        print('\n🎉 これで Claude API を使用できます！')
        print('   次のコマンドを実行: python chat.py\n')

    except Exception as e:
        print(f'\n❌ エラー: {e}')
        raise SystemExit(1)


if __name__ == '__main__':
    main()
