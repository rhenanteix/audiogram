# app/schemas/tenant.py
from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime


def _validate_logo_url(v: Optional[str]) -> Optional[str]:
    if v in (None, ""):
        return v
    if not (v.startswith("http://") or v.startswith("https://")):
        raise ValueError("ds_logo_url deve ser uma URL http(s) válida")
    return v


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
    @field_validator("ds_logo_url")
    @classmethod
    def logo_url(cls, v):
        return _validate_logo_url(v)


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

    @field_validator("ds_logo_url")
    @classmethod
    def logo_url(cls, v):
        return _validate_logo_url(v)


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
