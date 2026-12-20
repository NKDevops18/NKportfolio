from collections import defaultdict
from datetime import datetime, timezone
from email.message import EmailMessage
import html
import json
import os
from pathlib import Path
import smtplib
import time

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr, Field

app = FastAPI(
    title="Nithish Kumar J — Portfolio API",
    version="1.1.0",
    docs_url=None,
    redoc_url=None,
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
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

MESSAGES_FILE = Path(__file__).parent / "messages.json"
RATE_LIMIT_WINDOW_SEC = 60
RATE_LIMIT_MAX_REQUESTS = 5
_request_log: dict[str, list[float]] = defaultdict(list)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com https://cdnjs.cloudflare.com; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data:; "
        "connect-src 'self' http://localhost:8000 https://formspree.io; "
        "frame-ancestors 'none';"
    )
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    return response


def check_rate_limit(client_ip: str) -> None:
    now = time.time()
    recent = [t for t in _request_log[client_ip] if now - t < RATE_LIMIT_WINDOW_SEC]
    _request_log[client_ip] = recent
    if len(recent) >= RATE_LIMIT_MAX_REQUESTS:
        raise HTTPException(
            status_code=429,
            detail="Too many requests. Please wait a minute before trying again.",
        )
    _request_log[client_ip].append(now)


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
def submit_contact(payload: ContactRequest, request: Request):
    client_ip = request.client.host if request.client else "unknown"
    check_rate_limit(client_ip)

    entry = {
        "name": html.escape(payload.name.strip()),
        "email": payload.email,
        "subject": html.escape(payload.subject.strip()),
        "message": html.escape(payload.message.strip()),
        "received_at": datetime.now(timezone.utc).isoformat(),
    }
    try:
        save_message(entry)
        emailed = send_email_if_configured(payload)
    except Exception:
        return JSONResponse(
            status_code=500,
            content={"detail": "Unable to process message right now."},
        )

    return {
        "status": "received",
        "emailed": emailed,
        "message": "Thank you! Your message has been received.",
    }
