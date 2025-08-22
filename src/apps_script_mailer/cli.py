import os
import argparse
import json
from .mailer import send_email_via_apps_script

def main():
    parser = argparse.ArgumentParser(description="Send Gmail via Apps Script Web App (with attachments).")
    parser.add_argument("--webapp-url", default=os.getenv("ASM_WEBAPP_URL"), required=False, help="Apps Script Web App URL")
    parser.add_argument("--api-key", default=os.getenv("ASM_API_KEY"), required=False, help="API key for the Apps Script")
    parser.add_argument("--to", required=True, help="Recipient email (comma-separated for multiple)")
    parser.add_argument("--subject", required=True, help="Email subject")
    parser.add_argument("--text", default="", help="Plain text body")
    parser.add_argument("--html", help="HTML body")
    parser.add_argument("--cc", help="CC")
    parser.add_argument("--bcc", help="BCC")
    parser.add_argument("--reply-to", help="Reply-To")
    parser.add_argument("--name", help="Sender display name")
    parser.add_argument("--attach", action="append", default=[], help="Attachment file path (repeatable)")
    parser.add_argument("--timeout", type=int, default=60, help="Request timeout (seconds)")
    args = parser.parse_args()

    if not args.webapp_url:
        parser.error("--webapp-url is required (or set ASM_WEBAPP_URL)")
    if not args.api_key:
        parser.error("--api-key is required (or set ASM_API_KEY)")

    resp = send_email_via_apps_script(
        webapp_url=args.webapp_url,
        api_key=args.api_key,
        to=args.to,
        subject=args.subject,
        text_body=args.text,
        html_body=args.html,
        cc=args.cc,
        bcc=args.bcc,
        reply_to=args.reply_to,
        name=args.name,
        attachment_paths=list(args.attach) if args.attach else None,
        timeout=args.timeout,
    )
    print(json.dumps(resp, ensure_ascii=False, indent=2))
