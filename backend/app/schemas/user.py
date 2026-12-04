# app/schemas/user.py
from pydantic import BaseModel, field_validator
from typing import Literal, Optional
from datetime import datetime


PerfilLiteral = Literal["ADMIN", "SUPERVISOR", "COORDENADOR", "OPERADOR", "CONSULTA"]


class UserCreate(BaseModel):
    """Payload para criação de um novo usuário."""
    nm_login: str
    nm_usuario: str
    ds_email: str
    ds_senha: str
    ds_perfil: PerfilLiteral = "OPERADOR"
    id_tenant: Optional[int] = None
    nr_conselho: Optional[str] = None
    ds_especialidade: Optional[str] = None

    @field_validator("ds_senha")
    @classmethod
    def senha_minima(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("A senha deve ter no mínimo 8 caracteres")
        return v


class UserResponse(BaseModel):
    """Dados públicos do usuário retornados pela API (sem hash de senha)."""
    id_usuario: int
    id_tenant: int
    nm_login: str
    nm_usuario: str
    ds_email: str
    ds_perfil: str
    dt_criacao: Optional[datetime] = None
    fl_ativo: int
    nr_conselho: Optional[str] = None
    ds_especialidade: Optional[str] = None

    model_config = {"from_attributes": True}


class UserUpdate(BaseModel):
    """Payload para o usuário editar o próprio perfil (especialidade/conselho)."""

    nr_conselho: Optional[str] = None
    ds_especialidade: Optional[str] = None


class ChangePasswordRequest(BaseModel):
    username: str
    current_password: str
    new_password: str

    @field_validator("new_password")
    @classmethod
    def senha_minima(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("A nova senha deve ter no mínimo 8 caracteres")
        return v
