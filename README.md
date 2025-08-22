# apps-script-mailer

Python から **Google Apps Script Webアプリ** を叩いて、Gmail の**添付ファイル付き**メールを送るための軽量ライブラリです。

## インストール

ローカルのソースから:

```bash
pip install /path/to/apps-script-mailer-0.1.0
# もしくは
pip install /path/to/apps-script-mailer-0.1.0.zip
```

ビルドしてからインストール（任意）:

```bash
pipx run build
pip install dist/apps_script_mailer-0.1.0-py3-none-any.whl
```

> 依存: `requests`

## 使い方

```python
from apps_script_mailer import send_email_via_apps_script

resp = send_email_via_apps_script(
    webapp_url="https://script.google.com/macros/s/XXXXXX/exec",
    api_key="YOUR_LONG_RANDOM_SECRET",
    to="example@example.com",
    subject="添付テスト",
    text_body="Python から Apps Script 経由で送信",
    html_body="<p>HTML本文</p>",
    attachment_paths=["sample.pdf", "image.png"],
)
print(resp)
```

### CLI（おまけ）

`apps-script-mailer` コマンドで送信できます。

```bash
apps-script-mailer \
  --webapp-url "https://script.google.com/macros/s/XXXXXX/exec" \
  --api-key "YOUR_LONG_RANDOM_SECRET" \
  --to "example@example.com" \
  --subject "CLIテスト" \
  --text "CLIから送信" \
  --attach sample.pdf --attach image.png
```

環境変数 `ASM_WEBAPP_URL`, `ASM_API_KEY` があれば引数省略可。

## 注意

- From アドレスは Gmail のアカウント/エイリアス設定に従います。表示名は `name` で設定可能。
- 添付合計は Gmail の上限（メール全体 ~25MB、base64で約1.33倍）に収めてください。
