"""
email_utils.py
--------------
Sends you an email when someone submits the contact form.

This is OPTIONAL. If you haven't filled in the SMTP_* values in .env, the
function simply does nothing and returns False — the message is still saved
to the database and visible in your admin dashboard either way.
"""
import os
import smtplib
import ssl
from email.message import EmailMessage


def send_contact_email(name: str, email: str, message: str) -> bool:
    host = os.getenv("SMTP_HOST", "").strip()
    user = os.getenv("SMTP_USER", "").strip()
    password = os.getenv("SMTP_PASS", "").strip()
    to_addr = os.getenv("CONTACT_TO", "").strip() or user
    port = int(os.getenv("SMTP_PORT", "465") or "465")

    # Not configured — skip silently.
    if not (host and user and password and to_addr):
        return False

    msg = EmailMessage()
    msg["Subject"] = f"Portfolio message from {name}"
    msg["From"] = user
    msg["To"] = to_addr
    msg["Reply-To"] = email
    msg.set_content(
        f"New message from your portfolio contact form\n\n"
        f"Name:  {name}\n"
        f"Email: {email}\n\n"
        f"{message}\n"
    )

    try:
        if port == 465:
            context = ssl.create_default_context()
            with smtplib.SMTP_SSL(host, port, context=context) as server:
                server.login(user, password)
                server.send_message(msg)
        else:
            with smtplib.SMTP(host, port) as server:
                server.starttls(context=ssl.create_default_context())
                server.login(user, password)
                server.send_message(msg)
        return True
    except Exception as exc:  # noqa: BLE001 — never let email break the request
        print(f"[email] could not send: {exc}")
        return False
