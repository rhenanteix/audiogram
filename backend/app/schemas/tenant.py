# app/schemas/tenant.py
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class TenantBase(BaseModel):
    slug: str
    nm_razao_social: str
    nm_fantasia: Optional[str] = None
    ds_cnpj: Optional[str] = None
    ds_email: Optional[str] = None
    ds_telefone: Optional[str] = None
    ds_endereco: Optional[str] = None
    ds_logo_url: Optional[str] = None
    ds_cor_primaria: Optional[str] = None
    ds_cor_secundaria: Optional[str] = None
    fl_ativo: Optional[int] = 1


class TenantCreate(TenantBase):
    pass


class TenantUpdate(BaseModel):
    nm_razao_social: Optional[str] = None
    nm_fantasia: Optional[str] = None
    ds_cnpj: Optional[str] = None
    ds_email: Optional[str] = None
    ds_telefone: Optional[str] = None
    ds_endereco: Optional[str] = None
    ds_logo_url: Optional[str] = None
    ds_cor_primaria: Optional[str] = None
    ds_cor_secundaria: Optional[str] = None
    fl_ativo: Optional[int] = None


class TenantResponse(TenantBase):
    id_tenant: int
    dt_criacao: Optional[datetime] = None

    model_config = {"from_attributes": True}


class TenantBranding(BaseModel):
    """Dados de branding devolvidos ao frontend para white-label."""
    app_name: str
    app_short_name: str
    nm_fantasia: Optional[str] = None
    ds_logo_url: Optional[str] = None
    ds_cor_primaria: Optional[str] = None
    ds_cor_secundaria: Optional[str] = None

    model_config = {"from_attributes": True}
