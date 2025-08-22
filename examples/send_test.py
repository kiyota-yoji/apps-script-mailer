from apps_script_mailer import send_email_via_apps_script

# 環境変数から読み込む例（なければ直書きでもOK）
import os
WEBAPP_URL = os.getenv("ASM_WEBAPP_URL", "https://script.google.com/macros/s/XXXXXX/exec")
API_KEY = os.getenv("ASM_API_KEY", "YOUR_LONG_RANDOM_SECRET")

if __name__ == "__main__":
    resp = send_email_via_apps_script(
        webapp_url=WEBAPP_URL,
        api_key=API_KEY,
        to="example@example.com",
        subject="モジュール送信テスト",
        text_body="Pythonパッケージから送信テスト",
        html_body="<p>HTML本文</p>",
        attachment_paths=["sample.pdf"],
    )
    print(resp)
