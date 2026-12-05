# app/schemas/trabalhador.py
from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import datetime, date

from app.core.documentos import validar_cpf, somente_digitos


class TrabalhadorCreate(BaseModel):
    id_empresa: int
    nm_trabalhador: str
    ds_cpf: str
    dt_nascimento: Optional[date] = None
    ds_funcao: Optional[str] = None
    ds_setor: Optional[str] = None
    dt_admissao: Optional[date] = None

    @field_validator("nm_trabalhador")
    @classmethod
    def nome_obrigatorio(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Nome do trabalhador é obrigatório.")
        return v.strip()

    @field_validator("ds_cpf")
    @classmethod
    def cpf_valido(cls, v: str) -> str:
        if not validar_cpf(v):
            raise ValueError("CPF inválido.")
        return somente_digitos(v)


class TrabalhadorUpdate(BaseModel):
    id_empresa: Optional[int] = None
    nm_trabalhador: Optional[str] = None
    ds_cpf: Optional[str] = None
    dt_nascimento: Optional[date] = None
    ds_funcao: Optional[str] = None
    ds_setor: Optional[str] = None
    dt_admissao: Optional[date] = None

    @field_validator("ds_cpf")
    @classmethod
    def cpf_valido(cls, v: Optional[str]) -> Optional[str]:
        if not v:
            return v
        if not validar_cpf(v):
            raise ValueError("CPF inválido.")
        return somente_digitos(v)


class TrabalhadorResponse(BaseModel):
    id_trabalhador: int
    id_tenant: int
    id_empresa: int
    nm_trabalhador: str
    ds_cpf: str
    dt_nascimento: Optional[date] = None
    ds_funcao: Optional[str] = None
    ds_setor: Optional[str] = None
    dt_admissao: Optional[date] = None
    fl_ativo: int
    dt_criacao: Optional[datetime] = None

    model_config = {"from_attributes": True}
