# app/ee/tenancy.py
"""Guarda de multi-tenancy (Enterprise).

Na Community (sem licença Enterprise / feature `multi_tenancy`), o sistema opera
em single-tenant (apenas o tenant padrão `clinica`) e a criação de novos tenants
é bloqueada.
"""
from __future__ import annotations

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.licensing import has_feature, max_tenants
from app.db.models import Tenant


def ensure_can_create_tenant(db: Session) -> None:
    """Bloqueia criação de tenants sem a feature `multi_tenancy` ativa."""
    if not has_feature("multi_tenancy"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Multi-tenancy requer licença Enterprise ativa (feature 'multi_tenancy').",
        )
    total = db.query(Tenant).count()
    if total >= max_tenants():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Limite de tenants da licença atingido ({max_tenants()}).",
        )


def white_label_enabled() -> bool:
    """True se a remoção de marca / domínios customizados está liberada."""
    return has_feature("white_label")