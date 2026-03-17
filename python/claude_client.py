"""
Claude APIクライアント（OAuth対応）
Claude Codeとして認証してAPI制限を緩和
"""

import anthropic
from claude_oauth import is_oauth_token

CLAUDE_CODE_VERSION = '2.1.2'
CLAUDE_CODE_SYSTEM_PROMPT = "You are Claude Code, Anthropic's official CLI for Claude."


def create_claude_client(api_key: str, base_url: str = 'https://api.anthropic.com') -> anthropic.Anthropic:
    """
    Claude APIクライアントを作成
    OAuthトークンの場合はClaude Codeとして認証

    Args:
        api_key: アクセストークン
        base_url: ベースURL
    Returns:
        anthropic.Anthropic
    """
    if is_oauth_token(api_key):
        print('🔐 OAuthトークンを検出 - Claude Codeとして認証します')
        return anthropic.Anthropic(
            api_key=None,
            auth_token=api_key,
            base_url=base_url,
            default_headers={
                'accept': 'application/json',
                'anthropic-dangerous-direct-browser-access': 'true',
                'anthropic-beta': 'claude-code-20250219,oauth-2025-04-20,fine-grained-tool-streaming-2025-05-14,interleaved-thinking-2025-05-14',
                'user-agent': f'claude-cli/{CLAUDE_CODE_VERSION} (external, cli)',
                'x-app': 'cli',
            },
        )

    print('🔑 通常のAPIキーを使用')
    return anthropic.Anthropic(
        api_key=api_key,
        base_url=base_url,
        default_headers={
            'accept': 'application/json',
            'anthropic-dangerous-direct-browser-access': 'true',
            'anthropic-beta': 'fine-grained-tool-streaming-2025-05-14,interleaved-thinking-2025-05-14',
        },
    )


def send_message(
    client: anthropic.Anthropic,
    message: str,
    model: str = 'claude-sonnet-4-5-20250929',
    use_claude_code_prompt: bool = True,
) -> str:
    """
    Claude APIでメッセージを送信（ストリーミング）

    Args:
        client: Claudeクライアント
        message: ユーザーメッセージ
        model: モデル名
        use_claude_code_prompt: Claude Codeシステムプロンプトを使用するか
    Returns:
        str: 完全なレスポンステキスト
    """
    params = {
        'model': model,
        'max_tokens': 4096,
        'messages': [{'role': 'user', 'content': message}],
    }

    if use_claude_code_prompt:
        params['system'] = [{'type': 'text', 'text': CLAUDE_CODE_SYSTEM_PROMPT}]

    full_response = ''

    with client.messages.stream(**params) as stream:
        for event in stream:
            if (
                event.type == 'content_block_delta'
                and event.delta.type == 'text_delta'
            ):
                text = event.delta.text
                print(text, end='', flush=True)
                full_response += text

    print('\n')
    return full_response
