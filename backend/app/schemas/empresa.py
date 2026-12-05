# app/schemas/empresa.py
from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime

from app.core.documentos import validar_cnpj, somente_digitos


class EmpresaCreate(BaseModel):
    nm_razao_social: str
    nm_fantasia: Optional[str] = None
    ds_cnpj: Optional[str] = None
    ds_cnae: Optional[str] = None
    nr_grau_risco: int = 2
    ds_email: Optional[str] = None
    ds_telefone: Optional[str] = None
    ds_endereco: Optional[str] = None

    @field_validator("nm_razao_social")
    @classmethod
    def razao_obrigatoria(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Razão social é obrigatória.")
        return v.strip()

    @field_validator("ds_cnpj")
    @classmethod
    def cnpj_valido(cls, v: Optional[str]) -> Optional[str]:
        if not v:
            return v
        if not validar_cnpj(v):
            raise ValueError("CNPJ inválido.")
        return somente_digitos(v)

    @field_validator("nr_grau_risco")
    @classmethod
    def grau_risco_valido(cls, v: int) -> int:
        if v < 1 or v > 4:
            raise ValueError("Grau de risco deve ser de 1 a 4 (NR-4).")
        return v


class EmpresaUpdate(BaseModel):
    nm_razao_social: Optional[str] = None
    nm_fantasia: Optional[str] = None
    ds_cnpj: Optional[str] = None
    ds_cnae: Optional[str] = None
    nr_grau_risco: Optional[int] = None
    ds_email: Optional[str] = None
    ds_telefone: Optional[str] = None
    ds_endereco: Optional[str] = None

    @field_validator("ds_cnpj")
    @classmethod
    def cnpj_valido(cls, v: Optional[str]) -> Optional[str]:
        if not v:
            return v
        if not validar_cnpj(v):
            raise ValueError("CNPJ inválido.")
        return somente_digitos(v)

    @field_validator("nr_grau_risco")
    @classmethod
    def grau_risco_valido(cls, v: Optional[int]) -> Optional[int]:
        if v is not None and (v < 1 or v > 4):
            raise ValueError("Grau de risco deve ser de 1 a 4 (NR-4).")
        return v


class EmpresaResponse(BaseModel):
    id_empresa: int
    id_tenant: int
    nm_razao_social: str
    nm_fantasia: Optional[str] = None
    ds_cnpj: Optional[str] = None
    ds_cnae: Optional[str] = None
    nr_grau_risco: int = 2
    ds_email: Optional[str] = None
    ds_telefone: Optional[str] = None
    ds_endereco: Optional[str] = None
    fl_ativo: int
    dt_criacao: Optional[datetime] = None

    model_config = {"from_attributes": True}
