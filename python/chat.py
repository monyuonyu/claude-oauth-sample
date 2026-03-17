#!/usr/bin/env python3
"""
Claude APIチャットスクリプト
credentials.jsonの認証情報を使用
"""

import json
import time

from claude_oauth import refresh_claude_token
from claude_client import create_claude_client, send_message


def main():
    print('💬 Claude Chat (OAuth)\n')

    try:
        with open('credentials.json', encoding='utf-8') as f:
            credentials = json.load(f)

        # トークンの有効期限をチェック
        if time.time() * 1000 >= credentials['expires']:
            print('🔄 トークンの有効期限が切れています。リフレッシュします...')
            credentials = refresh_claude_token(credentials['refresh'])

            with open('credentials.json', 'w', encoding='utf-8') as f:
                json.dump(credentials, f, indent=2, ensure_ascii=False)

            print('✅ トークンをリフレッシュしました\n')

        client = create_claude_client(credentials['access'])

        print('📤 メッセージを送信中...\n')
        print('─' * 60)

        send_message(
            client,
            'こんにちは！あなたは誰ですか？簡潔に自己紹介してください。',
            model='claude-sonnet-4-5-20250929',
            use_claude_code_prompt=True,
        )

        print('─' * 60)
        print('\n✅ 完了！\n')

    except FileNotFoundError:
        print('❌ credentials.json が見つかりません')
        print('   先にログインしてください: python login.py\n')
        raise SystemExit(1)
    except Exception as e:
        print(f'❌ エラー: {e}')
        raise SystemExit(1)


if __name__ == '__main__':
    main()
