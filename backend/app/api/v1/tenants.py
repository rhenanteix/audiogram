# app/api/v1/tenants.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_tenant, require_perfis
from app.db.repositories import tenant as repo
from app.schemas.tenant import TenantCreate, TenantUpdate, TenantResponse, TenantBranding
from app.db.models import Tenant, User
from app.config import settings
from app.ee.tenancy import ensure_can_create_tenant, white_label_enabled

router = APIRouter(prefix="/tenants", tags=["Tenants (White-label)"])


@router.get("/branding", response_model=TenantBranding)
def get_branding(
    tenant: Tenant = Depends(get_current_tenant),
):
    """Retorna os dados de branding do tenant atual para o frontend aplicar white-label.

    Na Community (sem feature `white_label`), força a marca Audiogram e ignora
    customizações do tenant.
    """
    if not white_label_enabled():
        return TenantBranding(
            app_name=settings.APP_NAME,
            app_short_name=settings.APP_SHORT_NAME,
            nm_fantasia=None,
            ds_logo_url=None,
            ds_cor_primaria=settings.DEFAULT_PRIMARY_COLOR,
            ds_cor_secundaria=settings.DEFAULT_SECONDARY_COLOR,
        )
    return TenantBranding(
        app_name=settings.APP_NAME,
        app_short_name=settings.APP_SHORT_NAME,
        nm_fantasia=tenant.nm_fantasia,
        ds_logo_url=tenant.ds_logo_url,
        ds_cor_primaria=tenant.ds_cor_primaria or settings.DEFAULT_PRIMARY_COLOR,
        ds_cor_secundaria=tenant.ds_cor_secundaria or settings.DEFAULT_SECONDARY_COLOR,
    )


@router.get("", response_model=list[TenantResponse])
def list_tenants(
    current_user: User = Depends(require_perfis("ADMIN")),
    db: Session = Depends(get_db),
):
    """Lista tenants — restrito a ADMIN e escopado ao próprio tenant.

    Antes, qualquer anônimo listava todas as clínicas. Não existe
    super-admin global, então um ADMIN só enxerga a própria clínica.
    """
    own = repo.get_by_id(db, current_user.id_tenant)
    return [own] if own else []


@router.post("", response_model=TenantResponse, status_code=status.HTTP_201_CREATED)
def create_tenant(
    payload: TenantCreate,
    current_user: User = Depends(require_perfis("ADMIN")),
    db: Session = Depends(get_db),
):
    """Cria tenant — restrito a ADMIN autenticado + licença Enterprise.

    Antes, bastava a licença válida: qualquer anônimo criava tenants.
    """
    ensure_can_create_tenant(db)
    if repo.get_by_slug(db, payload.slug):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Já existe um tenant com este slug.",
        )
    return repo.create_tenant(db, payload)


@router.patch("/{id_tenant}", response_model=TenantResponse)
def update_tenant(
    id_tenant: int,
    payload: TenantUpdate,
    current_user: User = Depends(require_perfis("ADMIN")),
    db: Session = Depends(get_db),
):
    """Atualiza branding/dados do tenant — só o ADMIN do próprio tenant.

    Antes, qualquer anônimo alterava o branding de qualquer clínica.
    O 403 vem antes do 404 de propósito: não vazar se o id existe.
    """
    if id_tenant != current_user.id_tenant:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Você só pode alterar a sua própria clínica.",
        )
    tenant = repo.get_by_id(db, id_tenant)
    if not tenant:
        raise HTTPException(status_code=404, detail="Tenant não encontrado.")
    return repo.update_tenant(db, tenant, payload)
