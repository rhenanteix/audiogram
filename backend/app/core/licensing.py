# app/core/licensing.py
"""Sistema de licenciamento e feature flags (Open-Core).

A licença é um JWT assinado (HS256) contendo:
    {
        "plan": "enterprise" | "community",
        "max_tenants": int,
        "features": ["white_label", "multi_tenancy", "audit_log", "webhooks", ...],
        "expires_at": ISO-8601 (opcional),
        "sub": "audiogram-license"
    }

Sem licença válida (ou ausente), o sistema opera em modo Community (single-tenant),
com as features pagas desativadas.
"""
from __future__ import annotations

import logging
from datetime import datetime, timezone
from functools import lru_cache
from typing import Any

from app.config import settings

logger = logging.getLogger(__name__)

# Features liberadas por padrão no modo Community (gratuito).
COMMUNITY_FEATURES: tuple[str, ...] = ()

# Features que só existem no Enterprise.
ENTERPRISE_FEATURES: tuple[str, ...] = (
    "white_label",
    "multi_tenancy",
    "audit_log",
    "webhooks",
)


def _decode_license(raw: str) -> dict[str, Any] | None:
    """Decodifica e valida a licença JWT. Retorna o payload ou None."""
    if not raw:
        return None
    try:
        from jose import jwt, JWTError

        payload = jwt.decode(raw, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
    except JWTError as exc:
        logger.warning("Licença inválida: %s", exc)
        return None
    except Exception as exc:  # pragma: no cover - falhas inesperadas
        logger.warning("Falha ao decodificar licença: %s", exc)
        return None

    if payload.get("sub") != "audiogram-license":
        logger.warning("Licença com 'sub' inesperado; ignorando.")
        return None

    expires_at = payload.get("expires_at")
    if expires_at:
        try:
            exp = datetime.fromisoformat(str(expires_at).replace("Z", "+00:00"))
            if exp.tzinfo is None:
                exp = exp.replace(tzinfo=timezone.utc)
            if datetime.now(timezone.utc) > exp:
                logger.info("Licença expirada em %s; modo Community.", expires_at)
                return None
        except ValueError:
            logger.warning("'expires_at' inválido na licença; ignorando.")
            return None

    return payload


@lru_cache(maxsize=1)
def get_license() -> dict[str, Any]:
    """Carrega (uma vez) a licença a partir da env AUDIOGRAM_LICENSE_KEY."""
    return _decode_license(getattr(settings, "AUDIOGRAM_LICENSE_KEY", "") or {}) or {}


def is_enterprise() -> bool:
    """True se há licença Enterprise válida e ativa."""
    lic = get_license()
    if not lic:
        return False
    return str(lic.get("plan", "")).lower() == "enterprise"


def get_plan() -> str:
    return "enterprise" if is_enterprise() else "community"


def max_tenants() -> int:
    """Limite de tenants. Community = 1 (apenas o padrão)."""
    lic = get_license()
    if not lic:
        return 1
    try:
        return int(lic.get("max_tenants", 1))
    except (TypeError, ValueError):
        return 1


def has_feature(feature: str) -> bool:
    """True se a feature está liberada (licença Enterprise válida)."""
    if not is_enterprise():
        return False
    features = get_license().get("features", []) or []
    return feature in features


def enabled_features() -> list[str]:
    """Lista de features ativas (para o frontend)."""
    if not is_enterprise():
        return list(COMMUNITY_FEATURES)
    lic_features = list(get_license().get("features", []) or [])
    # Garante que features Enterprise conhecidas apareçam se a licença as listar.
    return [f for f in ENTERPRISE_FEATURES if f in lic_features] or lic_features


def license_info() -> dict[str, Any]:
    """Resumo público da licença (sem segredos)."""
    lic = get_license()
    return {
        "plan": get_plan(),
        "enterprise": is_enterprise(),
        "max_tenants": max_tenants(),
        "features": enabled_features(),
        "expires_at": lic.get("expires_at") if lic else None,
    }