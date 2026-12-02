# app/db/repositories/tenant.py
from sqlalchemy.orm import Session
from app.db.models import Tenant


def get_by_slug(db: Session, slug: str) -> Tenant | None:
    return db.query(Tenant).filter(Tenant.slug == slug, Tenant.fl_ativo == 1).first()


def get_by_id(db: Session, id_tenant: int) -> Tenant | None:
    return db.query(Tenant).filter(Tenant.id_tenant == id_tenant, Tenant.fl_ativo == 1).first()


def list_all(db: Session) -> list[Tenant]:
    return (
        db.query(Tenant)
        .order_by(Tenant.nm_fantasia.asc(), Tenant.nm_razao_social.asc())
        .all()
    )


def create_tenant(db: Session, payload) -> Tenant:
    tenant = Tenant(
        slug=payload.slug,
        nm_razao_social=payload.nm_razao_social,
        nm_fantasia=payload.nm_fantasia,
        ds_cnpj=payload.ds_cnpj,
        ds_email=payload.ds_email,
        ds_telefone=payload.ds_telefone,
        ds_endereco=payload.ds_endereco,
        ds_logo_url=payload.ds_logo_url,
        ds_cor_primaria=payload.ds_cor_primaria,
        ds_cor_secundaria=payload.ds_cor_secundaria,
        fl_ativo=payload.fl_ativo,
    )
    db.add(tenant)
    db.commit()
    db.refresh(tenant)
    return tenant


def update_tenant(db: Session, tenant: Tenant, payload) -> Tenant:
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(tenant, field, value)
    db.commit()
    db.refresh(tenant)
    return tenant
