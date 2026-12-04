# app/dependencies.py
import logging
from typing import Generator
from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.db.session import SessionLocal
from app.core.security import decode_token_payload
from app.db.repositories.user import get_by_login_and_tenant, get_by_login
from app.db.repositories.tenant import get_by_slug
from app.db.models import User, Tenant
from app.config import settings

logger = logging.getLogger(__name__)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/token")


def get_db() -> Generator:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_tenant(
    request: Request,
    db: Session = Depends(get_db),
) -> Tenant:
    """Resolve o tenant atual pelo header X-Tenant-ID (slug)."""
    tenant_slug = request.headers.get(settings.TENANT_HEADER) or settings.DEFAULT_TENANT_SLUG
    tenant = get_by_slug(db, tenant_slug)
    if not tenant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tenant '{tenant_slug}' não encontrado ou inativo.",
        )
    return tenant


def get_current_user(
    request: Request,
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db),
) -> User:
    payload = decode_token_payload(token)
    if not payload or not payload.get("sub"):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    login = payload["sub"]

    # Valida o tenant do token contra o header X-Tenant-ID (quando informado),
    # impedindo que um token de um tenant seja usado em outro.
    tenant_slug = request.headers.get(settings.TENANT_HEADER)
    if tenant_slug:
        tenant = get_by_slug(db, tenant_slug)
        if not tenant:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Tenant '{tenant_slug}' não encontrado ou inativo.",
            )
        token_tid = payload.get("tid")
        if token_tid is not None and str(token_tid) != str(tenant.id_tenant):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token não pertence a este tenant.",
                headers={"WWW-Authenticate": "Bearer"},
            )

    # O token não carrega tenant; o cliente deve enviar X-Tenant-ID em cada requisição.
    # Para simplificar, buscamos o usuário ativo por login (único no sistema).
    user = get_by_login(db, login)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


def require_perfis(*perfis: str):
    def _check(user: User = Depends(get_current_user)) -> User:
        if user.ds_perfil not in perfis:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Acesso restrito. Perfil necessário: {', '.join(perfis)}. "
                       f"Seu perfil: {user.ds_perfil}",
            )
        return user
    return _check


def require_escrita():
    def _check(user: User = Depends(get_current_user)) -> User:
        if user.ds_perfil == "CONSULTA":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Acesso restrito. Seu perfil (CONSULTA) permite apenas visualização.",
            )
        return user
    return _check
