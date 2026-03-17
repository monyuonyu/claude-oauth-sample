"""
Anthropic (Claude Pro/Max) OAuth認証
"""

import json
import time
import urllib.parse
import urllib.request

from pkce import generate_pkce

# Anthropic OAuth設定
CLIENT_ID = '9d1c250a-e61b-44d9-88ed-5944d1962f5e'
AUTHORIZE_URL = 'https://claude.ai/oauth/authorize'
TOKEN_URL = 'https://console.anthropic.com/v1/oauth/token'
REDIRECT_URI = 'https://console.anthropic.com/oauth/code/callback'
SCOPES = 'org:create_api_key user:profile user:inference'


def login_claude(on_auth_url, on_prompt_code):
    """
    Claude OAuthログインフロー

    Args:
        on_auth_url: 認証URLを受け取るコールバック関数
        on_prompt_code: ユーザーに認証コードの入力を求めるコールバック関数
    Returns:
        dict: {"refresh": str, "access": str, "expires": int}
    """
    # 1. PKCEペアを生成
    verifier, challenge = generate_pkce()

    # 2. 認証URLを構築
    params = urllib.parse.urlencode({
        'code': 'true',
        'client_id': CLIENT_ID,
        'response_type': 'code',
        'redirect_uri': REDIRECT_URI,
        'scope': SCOPES,
        'code_challenge': challenge,
        'code_challenge_method': 'S256',
        'state': verifier,
    })
    auth_url = f"{AUTHORIZE_URL}?{params}"

    # 3. 認証URLをユーザーに提示
    on_auth_url(auth_url)

    # 4. ユーザーから認証コード取得（形式: code#state）
    auth_code = on_prompt_code()
    splits = auth_code.split('#')
    code = splits[0]
    state = splits[1] if len(splits) > 1 else verifier

    # 5. 認証コードをトークンに交換
    body = json.dumps({
        'grant_type': 'authorization_code',
        'client_id': CLIENT_ID,
        'code': code,
        'state': state,
        'redirect_uri': REDIRECT_URI,
        'code_verifier': verifier,
    }).encode()

    req = urllib.request.Request(
        TOKEN_URL,
        data=body,
        headers={'Content-Type': 'application/json'},
        method='POST',
    )

    with urllib.request.urlopen(req) as resp:
        token_data = json.loads(resp.read())

    # 6. 有効期限を計算（5分のバッファを追加）
    expires_at = int(time.time() * 1000) + token_data['expires_in'] * 1000 - 5 * 60 * 1000

    return {
        'refresh': token_data['refresh_token'],
        'access': token_data['access_token'],
        'expires': expires_at,
    }


def refresh_claude_token(refresh_token):
    """
    リフレッシュトークンで新しいアクセストークンを取得

    Args:
        refresh_token: リフレッシュトークン
    Returns:
        dict: {"refresh": str, "access": str, "expires": int}
    """
    body = json.dumps({
        'grant_type': 'refresh_token',
        'client_id': CLIENT_ID,
        'refresh_token': refresh_token,
    }).encode()

    req = urllib.request.Request(
        TOKEN_URL,
        data=body,
        headers={'Content-Type': 'application/json'},
        method='POST',
    )

    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read())

    return {
        'refresh': data['refresh_token'],
        'access': data['access_token'],
        'expires': int(time.time() * 1000) + data['expires_in'] * 1000 - 5 * 60 * 1000,
    }


def is_oauth_token(api_key: str) -> bool:
    """トークンがOAuthトークンかどうかを判定"""
    return 'sk-ant-oat' in api_key
