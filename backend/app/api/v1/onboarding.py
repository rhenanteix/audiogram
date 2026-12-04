# app/api/v1/onboarding.py
import re
import secrets
import unicodedata

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.config import settings
from app.core.licensing import has_feature, max_tenants
from app.core.mailer import send_email
from app.core.ratelimit import check_rate_limit
from app.core.security import create_access_token, hash_password
from app.db.models import Perfil, Tenant, User
from app.dependencies import get_db
from app.schemas.onboarding import OnboardingRegister, OnboardingResponse
from app.schemas.user import UserResponse

router = APIRouter(prefix="/onboarding", tags=["Onboarding Self-Service"])

# Limite de tentativas de cadastro por IP (janela de 1 hora).
_RATE_LIMIT = 10
_RATE_WINDOW = 3600


def _slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^a-zA-Z0-9]+", "-", text).strip("-").lower()
    return text[:60] or "clinica"


def _unique_slug(db: Session, base: str) -> str:
    slug = base
    n = 1
    while db.query(Tenant).filter(Tenant.slug == slug).first():
        n += 1
        slug = f"{base}-{n}"
    return slug


@router.post("/register", response_model=OnboardingResponse, status_code=status.HTTP_201_CREATED)
def onboarding_register(
    payload: OnboardingRegister,
    request: Request,
    db: Session = Depends(get_db),
):
    """Criação atômica de Tenant + usuário admin e retorno do JWT.

    Fluxo self-service: a clínica informa nome, responsável, e-mail e senha.
    O tenant recebe um slug único derivado do nome da clínica.

    Segurança:
    - Rate limit por IP (contém cadastro em massa).
    - Respeita o guard de multi-tenancy/limite da licença. Em Community
      (single-tenant) só é permitido o bootstrap (banco sem tenants).
    """
    client_ip = request.client.host if request.client else "unknown"
    if not check_rate_limit(f"onboarding:{client_ip}", _RATE_LIMIT, _RATE_WINDOW):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Muitas tentativas de cadastro. Tente novamente mais tarde.",
        )

    total_tenants = db.query(Tenant).count()
    if not has_feature("multi_tenancy") and total_tenants > 0:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=(
                "O cadastro self-service (multi-tenant) requer licença Enterprise ativa. "
                "Nesta instalação single-tenant, use o login padrão da clínica."
            ),
        )
    if total_tenants >= max_tenants():
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=f"Limite de clínicas da licença atingido ({max_tenants()}).",
        )

    email = payload.ds_email.strip().lower()

    if db.query(User).filter(User.ds_email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Este e-mail já está em uso.",
        )

    slug = _unique_slug(db, _slugify(payload.nm_clinica))

    tenant = Tenant(
        slug=slug,
        nm_razao_social=payload.nm_clinica,
        nm_fantasia=payload.nm_clinica,
        ds_email=email,
        fl_ativo=1,
    )
    db.add(tenant)
    db.flush()  # atribui id_tenant sem commit

    perfil = db.query(Perfil).filter(Perfil.ds_perfil == "ADMIN").first()
    verification_token = secrets.token_urlsafe(32)
    user = User(
        id_tenant=tenant.id_tenant,
        nm_login=email,
        nm_usuario=payload.nm_usuario,
        ds_email=email,
        ds_senha_hash=hash_password(payload.ds_senha),
        ds_perfil="ADMIN",
        id_perfil=perfil.id_perfil if perfil else None,
        fl_ativo=1,
        fl_troca_senha=0,
        fl_email_verificado=0 if settings.REQUIRE_EMAIL_VERIFICATION else 1,
        ds_email_token=verification_token,
    )
    db.add(user)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="E-mail ou dados já estão em uso.",
        )

    db.refresh(tenant)
    db.refresh(user)

    if settings.REQUIRE_EMAIL_VERIFICATION:
        verify_link = f"{settings.APP_BASE_URL}/verify-email?token={verification_token}"
        send_email(
            email,
            "Confirme seu e-mail — Audiogram",
            (
                f"Olá, {payload.nm_usuario}!\n\n"
                f"Confirme seu e-mail para ativar a clínica {payload.nm_clinica}:\n"
                f"{verify_link}\n\n"
                "Se não foi você, ignore este e-mail."
            ),
        )

    token = create_access_token({"sub": user.nm_login, "tid": str(user.id_tenant)})

    return OnboardingResponse(
        access_token=token,
        tenant_slug=tenant.slug,
        email_verification_required=settings.REQUIRE_EMAIL_VERIFICATION,
        user=UserResponse(
            id_usuario=user.id_usuario,
            id_tenant=user.id_tenant,
            nm_login=user.nm_login,
            nm_usuario=user.nm_usuario,
            ds_email=user.ds_email,
            ds_perfil=user.ds_perfil,
            dt_criacao=user.dt_criacao,
            fl_ativo=user.fl_ativo,
        ),
    )


@router.get("/verify", status_code=status.HTTP_200_OK)
def verify_email(token: str, db: Session = Depends(get_db)):
    """Confirma o e-mail do usuário a partir do token enviado por e-mail."""
    user = db.query(User).filter(User.ds_email_token == token).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Token de verificação inválido ou já utilizado.",
        )
    user.fl_email_verificado = 1
    user.ds_email_token = None
    db.commit()
    return {"detail": "E-mail verificado com sucesso."}