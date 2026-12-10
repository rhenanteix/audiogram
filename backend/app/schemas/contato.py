"""Schemas para Contato / Lead da Landing Page."""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class ContatoBase(BaseModel):
    nm_primeiro_nome: str = Field(..., min_length=1, max_length=100, description="Primeiro nome")
    nm_sobrenome: str = Field(..., min_length=1, max_length=100, description="Sobrenome")
    ds_email: EmailStr = Field(..., description="E-mail de contato")
    ds_empresa: Optional[str] = Field(None, max_length=200, description="Nome da empresa")
    ds_tamanho_empresa: Optional[str] = Field(None, max_length=50, description="Tamanho da empresa")
    ds_observacao: Optional[str] = Field(None, max_length=1000, description="Observações")


class ContatoCreate(ContatoBase):
    pass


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
