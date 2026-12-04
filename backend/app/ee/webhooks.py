# app/ee/webhooks.py
"""Webhooks de integração (Enterprise, feature `webhooks`).

Dispara eventos para clínicas pagantes integrarem o Audiogram com prontuários
eletrônicos (PEP) ou WhatsApp. Em Community, é no-op.

Configuração: env `AUDIOGRAM_WEBHOOK_URLS` (lista separada por vírgula).
"""
from __future__ import annotations

import logging
import os
import threading
from typing import Any, Optional

from app.core.licensing import has_feature

logger = logging.getLogger(__name__)

# Eventos suportados.
EVENT_EXAM_COMPLETED = "exam.completed"
EVENT_PDF_GENERATED = "pdf.generated"


def webhooks_enabled() -> bool:
    return has_feature("webhooks")


def _urls() -> list[str]:
    raw = os.getenv("AUDIOGRAM_WEBHOOK_URLS", "") or ""
    return [u.strip() for u in raw.split(",") if u.strip()]


def _post(url: str, body: dict) -> None:
    try:
        import httpx

        httpx.post(url, json=body, timeout=10)
    except Exception as exc:  # pragma: no cover - integração externa
        logger.warning("Webhook %s falhou: %s", url, exc)


def dispatch_webhook(event: str, payload: dict[str, Any], ip: Optional[str] = None) -> None:
    """Dispara um webhook (fire-and-forget). No-op em Community."""
    if not webhooks_enabled():
        return
    urls = _urls()
    if not urls:
        return
    body = {"event": event, "ip": ip, "data": payload}
    for url in urls:
        threading.Thread(target=_post, args=(url, body), daemon=True).start()