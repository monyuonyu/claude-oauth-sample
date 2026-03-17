"""
PKCE (Proof Key for Code Exchange) ユーティリティ
"""

import os
import hashlib
import base64


def generate_pkce():
    """
    PKCEのcode_verifierとcode_challengeを生成
    Returns: (verifier, challenge)
    """
    # ランダムなverifierを生成（32バイト）
    verifier_bytes = os.urandom(32)
    verifier = base64.urlsafe_b64encode(verifier_bytes).rstrip(b'=').decode()

    # SHA-256でchallengeを計算
    digest = hashlib.sha256(verifier.encode()).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b'=').decode()

    return verifier, challenge
