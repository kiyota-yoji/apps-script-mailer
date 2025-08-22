from __future__ import annotations

import base64
import mimetypes
from pathlib import Path
from typing import Optional, List, Dict
import requests


def build_attachment(path: str) -> dict:
    """
    ローカルファイルを base64 添付オブジェクトに変換します。

    :param path: ファイルパス
    :return: {filename, mimeType, content_base64}
    """
    p = Path(path)
    data = p.read_bytes()
    b64 = base64.b64encode(data).decode("ascii")
    mime, _ = mimetypes.guess_type(p.name)
    return {
        "filename": p.name,
        "mimeType": mime or "application/octet-stream",
        "content_base64": b64,
    }


def send_email_via_apps_script(
    webapp_url: str,
    api_key: str,
    to: str,
    subject: str,
    text_body: str = "",
    html_body: Optional[str] = None,
    cc: Optional[str] = None,
    bcc: Optional[str] = None,
    reply_to: Optional[str] = None,
    name: Optional[str] = None,
    attachment_paths: Optional[List[str]] = None,
    timeout: int = 60,
) -> Dict:
    """
    Apps Script Webアプリ経由で Gmail 送信（添付対応）を行う。

    :param webapp_url: デプロイしたWebアプリのURL
    :param api_key: Apps Script側で設定したAPIキー
    :param to: 宛先メールアドレス（カンマ区切りで複数可）
    :param subject: 件名
    :param text_body: プレーンテキスト本文
    :param html_body: HTML本文（任意）
    :param cc: CC（任意）
    :param bcc: BCC（任意）
    :param reply_to: 返信先（任意）
    :param name: 差出人名（Fromの表示名）（任意）
    :param attachment_paths: 添付ファイルパスのリスト（任意）
    :param timeout: リクエストタイムアウト秒数
    :return: Apps Script側からのJSONレスポンス
    """
    payload: dict = {
        "apiKey": api_key,
        "to": to,
        "subject": subject,
        "textBody": text_body,
    }
    if html_body:
        payload["htmlBody"] = html_body
    if cc:
        payload["cc"] = cc
    if bcc:
        payload["bcc"] = bcc
    if reply_to:
        payload["replyTo"] = reply_to
    if name:
        payload["name"] = name
    if attachment_paths:
        payload["attachments"] = [build_attachment(p) for p in attachment_paths]

    r = requests.post(webapp_url, json=payload, timeout=timeout)
    r.raise_for_status()
    return r.json()
