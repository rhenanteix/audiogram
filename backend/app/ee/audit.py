# app/ee/audit.py
"""Logs de Auditoria Médica (LGPD) — Enterprise (feature `audit_log`).

Registra quem criou, editou, finalizou ou exportou cada laudo audiométrico,
com timestamp e IP. Em Community (sem a feature), é um no-op.
"""
from __future__ import annotations

import logging
from typing import Any, Optional

from sqlalchemy.orm import Session

from app.core.licensing import has_feature

logger = logging.getLogger(__name__)

# Ações suportadas.
ACAO_CREATE = "CREATE"
ACAO_UPDATE = "UPDATE"
ACAO_FINALIZE = "FINALIZE"
ACAO_EXPORT = "EXPORT"


def audit_enabled() -> bool:
    return has_feature("audit_log")


def record_audit(
    db: Session,
    acao: str,
    *,
    id_tenant: Optional[int] = None,
    id_exame: Optional[int] = None,
    id_usuario: Optional[int] = None,
    ip: Optional[str] = None,
    detalhes: Optional[Any] = None,
) -> None:
    """Grava um evento de auditoria. No-op em Community."""
    if not audit_enabled():
        return
    from app.db.models import AuditLog

    ds_detalhes = None
    if detalhes is not None:
        ds_detalhes = str(detalhes)[:1000]

    try:
        db.add(
            AuditLog(
                id_tenant=id_tenant,
                id_exame=id_exame,
                id_usuario=id_usuario,
                ds_acao=acao,
                ds_detalhes=ds_detalhes,
                ds_ip=ip,
            )
        )
        db.commit()
    except Exception as exc:  # pragma: no cover - auditoria não deve quebrar o fluxo
        logger.warning("Falha ao gravar auditoria: %s", exc)
        db.rollback()


def client_ip(request) -> Optional[str]:
    """Extrai o IP do cliente de forma tolerante a proxies."""
    if request is None:
        return None
    fwd = request.headers.get("x-forwarded-for")
    if fwd:
        return fwd.split(",")[0].strip()
    real = request.headers.get("x-real-ip")
    if real:
        return real
    if getattr(request, "client", None):
        return request.client.host
    return None