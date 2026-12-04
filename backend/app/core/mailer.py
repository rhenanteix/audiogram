# app/core/mailer.py
"""Envio de e-mail (SMTP opcional).

Sem SMTP configurado, apenas registra o e-mail no log (útil em dev/testes).
"""
from __future__ import annotations

import logging
import smtplib
from email.message import EmailMessage

from app.config import settings

logger = logging.getLogger(__name__)


def send_email(to: str, subject: str, body: str) -> None:
    """Envia um e-mail. Se SMTP não estiver configurado, faz log fallback."""
    if not settings.SMTP_HOST:
        logger.info(
            "SMTP não configurado; e-mail não enviado.\nPara: %s\nAssunto: %s\n\n%s",
            to,
            subject,
            body,
        )
        return

    msg = EmailMessage()
    msg["From"] = settings.SMTP_FROM or settings.SMTP_USER
    msg["To"] = to
    msg["Subject"] = subject
    msg.set_content(body)

    try:
        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.starttls()
            if settings.SMTP_USER:
                server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.send_message(msg)
        logger.info("E-mail enviado para %s", to)
    except Exception as exc:  # pragma: no cover - falhas de rede
        logger.warning("Falha ao enviar e-mail para %s: %s", to, exc)