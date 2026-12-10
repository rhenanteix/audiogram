"""Schemas para Contato / Lead da Landing Page."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict, field_validator

# Domínios de e-mail pessoal: a landing é B2B e só aceita e-mail corporativo.
DOMINIOS_PESSOAIS = frozenset(
    {
        "gmail.com",
        "googlemail.com",
        "hotmail.com",
        "outlook.com",
        "live.com",
        "msn.com",
        "yahoo.com",
        "yahoo.com.br",
        "icloud.com",
        "me.com",
        "mac.com",
        "proton.me",
        "protonmail.com",
        "bol.com.br",
        "uol.com.br",
        "terra.com.br",
        "ig.com.br",
    }
)


class ContatoBase(BaseModel):
    nm_primeiro_nome: str = Field(..., min_length=1, max_length=100, description="Primeiro nome")
    nm_sobrenome: str = Field(..., min_length=1, max_length=100, description="Sobrenome")
    ds_email: EmailStr = Field(..., description="E-mail de contato")
    ds_empresa: Optional[str] = Field(None, max_length=200, description="Nome da empresa")
    ds_tamanho_empresa: Optional[str] = Field(None, max_length=50, description="Tamanho da empresa")
    ds_observacao: Optional[str] = Field(None, max_length=1000, description="Observações")


class ContatoCreate(ContatoBase):
    @field_validator("ds_email")
    @classmethod
    def email_deve_ser_corporativo(cls, value: str) -> str:
        domain = value.rsplit("@", 1)[-1].lower()
        if domain in DOMINIOS_PESSOAIS:
            raise ValueError("Use seu e-mail corporativo — e-mail pessoal não é aceito.")
        return value


class ContatoResponse(ContatoBase):
    model_config = ConfigDict(from_attributes=True)

    id_contato: int
    fl_ativo: int
    dt_criacao: datetime


class ContatoListResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id_contato: int
    nm_primeiro_nome: str
    nm_sobrenome: str
    ds_email: str
    ds_empresa: Optional[str]
    ds_tamanho_empresa: Optional[str]
    dt_criacao: datetime
