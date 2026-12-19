from datetime import datetime, timezone
import json
import os
from pathlib import Path
import smtplib
from email.message import EmailMessage

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field

app = FastAPI(
    title="Nithish Kumar J — Portfolio API",
    version="1.0.0",
    description="Backend API for contact form submissions and portfolio metadata.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:8080",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:8080",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MESSAGES_FILE = Path(__file__).parent / "messages.json"


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    subject: str = Field(..., min_length=2, max_length=150)
    message: str = Field(..., min_length=5, max_length=3000)


def save_message(entry: dict) -> None:
    existing = []
    if MESSAGES_FILE.exists():
        try:
            existing = json.loads(MESSAGES_FILE.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            existing = []
    existing.append(entry)
    MESSAGES_FILE.write_text(json.dumps(existing, indent=2), encoding="utf-8")


def send_email_if_configured(payload: ContactRequest) -> bool:
    smtp_host = os.getenv("SMTP_HOST", "smtp.gmail.com")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_user = os.getenv("SMTP_USER", "")
    smtp_pass = os.getenv("SMTP_PASS", "")
    to_email = os.getenv("CONTACT_TO_EMAIL", "nithish.techops@gmail.com")

    if not smtp_user or not smtp_pass:
        return False

    msg = EmailMessage()
    msg["Subject"] = f"[Portfolio] {payload.subject}"
    msg["From"] = smtp_user
    msg["To"] = to_email
    msg["Reply-To"] = payload.email
    msg.set_content(
        f"Name: {payload.name}\nEmail: {payload.email}\n\nMessage:\n{payload.message}"
    )

    with smtplib.SMTP(smtp_host, smtp_port) as server:
        server.starttls()
        server.login(smtp_user, smtp_pass)
        server.send_message(msg)
    return True


@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "nithish-portfolio-api"}


@app.post("/api/contact")
def submit_contact(payload: ContactRequest):
    entry = {
        "name": payload.name,
        "email": payload.email,
        "subject": payload.subject,
        "message": payload.message,
        "received_at": datetime.now(timezone.utc).isoformat(),
    }
    try:
        save_message(entry)
        emailed = send_email_if_configured(payload)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Failed to process message: {exc}")

    return {
        "status": "received",
        "emailed": emailed,
        "message": "Thank you! Your message has been received.",
    }
