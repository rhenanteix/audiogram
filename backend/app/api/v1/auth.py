# app/api/v1/auth.py
from fastapi import APIRouter, Depends, HTTPException, status, Request
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.schemas.auth import TokenResponse, ChangePasswordRequest
from app.schemas.user import UserCreate, UserResponse, UserUpdate
from app.core.security import verify_password, create_access_token, hash_password
from app.core.ratelimit import check_rate_limit
from app.db.repositories.user import get_by_login_and_tenant, create_user, get_by_login
from app.db.repositories.tenant import get_by_slug
from app.dependencies import get_db, get_current_user
from app.db.models import User
from app.config import settings

router = APIRouter(prefix="/auth", tags=["Autenticação"])

# Rate limit de login por IP (janela de 60s).
_LOGIN_RATE_LIMIT = 20
_LOGIN_RATE_WINDOW = 60

# Rate limit de auto-registro por IP (janela de 1h, igual ao onboarding).
# Sem ele, o endpoint aberto vira vetor de criação em massa de contas.
_REGISTER_RATE_LIMIT = 10
_REGISTER_RATE_WINDOW = 3600


def _resolve_tenant_id(request: Request, db: Session) -> int:
    tenant_slug = request.headers.get(settings.TENANT_HEADER) or settings.DEFAULT_TENANT_SLUG
    tenant = get_by_slug(db, tenant_slug)
    if not tenant:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Tenant '{tenant_slug}' não encontrado ou inativo.",
        )
    return tenant.id_tenant


@router.post("/token", response_model=TokenResponse)
def login(
    request: Request,
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db),
):
    client_ip = request.client.host if request.client else "unknown"
    if not check_rate_limit(f"login:{client_ip}", _LOGIN_RATE_LIMIT, _LOGIN_RATE_WINDOW):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Muitas tentativas de login. Tente novamente em instantes.",
        )

    id_tenant = _resolve_tenant_id(request, db)
    usuario = get_by_login_and_tenant(db, form.username, id_tenant)

    if not usuario or not verify_password(form.password, usuario.ds_senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Login ou senha incorretos",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if getattr(usuario, "fl_troca_senha", 0) == 1:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="REQUIRE_PASSWORD_CHANGE",
        )

    if settings.REQUIRE_EMAIL_VERIFICATION and getattr(usuario, "fl_email_verificado", 1) != 1:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="EMAIL_NOT_VERIFIED",
        )

    token = create_access_token({"sub": usuario.nm_login, "tid": str(usuario.id_tenant)})
    return TokenResponse(access_token=token)


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    request: Request,
    db: Session = Depends(get_db),
):
    id_tenant = _resolve_tenant_id(request, db)
    usuario = get_by_login_and_tenant(db, payload.username, id_tenant)

    if not usuario or not verify_password(payload.current_password, usuario.ds_senha_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="A senha atual está incorreta.",
        )

    if len(payload.new_password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A nova senha deve ter no mínimo 8 caracteres.",
        )

    usuario.ds_senha_hash = hash_password(payload.new_password)
    usuario.fl_troca_senha = 0
    db.commit()

    return {"detail": "Senha alterada com sucesso"}


@router.get("/me", response_model=UserResponse)
def get_me(
    current_user: User = Depends(get_current_user),
):
    """Retorna os dados do usuário autenticado."""
    return current_user


@router.put("/me", response_model=UserResponse)
def update_me(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Atualiza o perfil do próprio usuário (especialidade e conselho)."""
    if payload.nr_conselho is not None:
        current_user.nr_conselho = payload.nr_conselho.strip() or None
    if payload.ds_especialidade is not None:
        current_user.ds_especialidade = payload.ds_especialidade.strip() or None
    db.commit()
    db.refresh(current_user)
    return current_user


@router.patch("/me", response_model=UserResponse)
def patch_me(
    payload: UserUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Atualizacao parcial do perfil do próprio usuário (PATCH)."""
    if payload.nr_conselho is not None:
        current_user.nr_conselho = payload.nr_conselho.strip() or None
    if payload.ds_especialidade is not None:
        current_user.ds_especialidade = payload.ds_especialidade.strip() or None
    db.commit()
    db.refresh(current_user)
    return current_user


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
def register_user(
    request: Request,
    payload: UserCreate,
    db: Session = Depends(get_db),
):
    """Cria conta para usuário local vinculado a um tenant.

    Segurança: o auto-registro público SEMPRE cria OPERADOR. O perfil
    enviado pelo cliente é ignorado — antes desta correção, qualquer
    pessoa podia se registrar como ADMIN enviando ds_perfil=ADMIN.
    Criar ADMIN/SUPERVISOR/COORDENADOR continua sendo tarefa de um
    ADMIN autenticado (ou do onboarding, que cria o admin da clínica).
    """
    from sqlalchemy.exc import IntegrityError

    client_ip = request.client.host if request.client else "unknown"
    if not check_rate_limit(f"register:{client_ip}", _REGISTER_RATE_LIMIT, _REGISTER_RATE_WINDOW):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Muitas tentativas de cadastro. Tente novamente mais tarde.",
        )

    id_tenant = _resolve_tenant_id(request, db)
    payload.id_tenant = id_tenant
    # Nunca confiar no perfil enviado pelo cliente no auto-registro.
    payload.ds_perfil = "OPERADOR"

    if get_by_login(db, payload.nm_login):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Login já está em uso.",
        )

    try:
        user = create_user(db, payload)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Login ou e-mail já estão em uso.",
        )

    return UserResponse(
        id_usuario=user.id_usuario,
        id_tenant=user.id_tenant,
        nm_login=user.nm_login,
        nm_usuario=user.nm_usuario,
        ds_email=user.ds_email,
        ds_perfil=user.ds_perfil,
        dt_criacao=user.dt_criacao,
        fl_ativo=user.fl_ativo,
    )
