# app/api/v1/onboarding.py
import re
import unicodedata

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import create_access_token, hash_password
from app.db.models import Perfil, Tenant, User
from app.dependencies import get_db
from app.schemas.onboarding import OnboardingRegister, OnboardingResponse
from app.schemas.user import UserResponse

router = APIRouter(prefix="/onboarding", tags=["Onboarding Self-Service"])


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
def onboarding_register(payload: OnboardingRegister, db: Session = Depends(get_db)):
    """Criação atômica de Tenant + usuário admin e retorno do JWT.

    Fluxo self-service: a clínica informa nome, responsável, e-mail e senha.
    O tenant recebe um slug único derivado do nome da clínica.
    """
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

    token = create_access_token({"sub": user.nm_login, "tid": str(user.id_tenant)})

    return OnboardingResponse(
        access_token=token,
        tenant_slug=tenant.slug,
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