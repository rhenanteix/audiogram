# app/schemas/onboarding.py
from pydantic import BaseModel, field_validator

from app.schemas.user import UserResponse


class OnboardingRegister(BaseModel):
    """Payload do onboarding self-service (cria Tenant + usuário admin)."""
    nm_clinica: str
    nm_usuario: str
    ds_email: str
    ds_senha: str

    @field_validator("nm_clinica", "nm_usuario", "ds_email")
    @classmethod
    def nao_vazio(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Campo obrigatório")
        return v.strip()

    @field_validator("ds_senha")
    @classmethod
    def senha_minima(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("A senha deve ter no mínimo 8 caracteres")
        return v


class OnboardingResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    tenant_slug: str
    email_verification_required: bool = False
    user: UserResponse