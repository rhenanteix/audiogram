# app/db/seed.py
"""Inicialização do banco SQLite: cria tabelas e dados iniciais (tenant + perfis + admin)."""
import logging
from app.db.session import engine, SessionLocal, Base
from app.db import models  # noqa: F401 — garante registro dos models no metadata
from app.db.models import Perfil, User, Tenant
from app.core.security import hash_password
from app.config import settings

logger = logging.getLogger(__name__)

PERFIS = [
    ("ADMIN", "Administrador"),
    ("SUPERVISOR", "Supervisor"),
    ("COORDENADOR", "Coordenador"),
    ("OPERADOR", "Operador"),
    ("CONSULTA", "Somente consulta"),
]

DEFAULT_TENANT_SLUG = settings.DEFAULT_TENANT_SLUG
DEFAULT_TENANT_NAME = "Clínica Audiogram"
ADMIN_LOGIN = "admin"
ADMIN_SENHA = settings.ADMIN_PASSWORD


def init_db(engine_=None, session=None) -> None:
    """Cria tabelas e dados iniciais.

    Aceita engine/session opcionais (útil em testes com SQLite em memória).
    Quando omitidos, usa os objetos de nível do módulo.
    """
    bind_engine = engine_ or engine
    Base.metadata.create_all(bind=bind_engine)

    if session is not None:
        db = session
        own_session = False
    else:
        db = SessionLocal()
        own_session = True

    try:
        # Tenant padrão (white-label)
        tenant = db.query(Tenant).filter(Tenant.slug == DEFAULT_TENANT_SLUG).first()
        if not tenant:
            tenant = Tenant(
                slug=DEFAULT_TENANT_SLUG,
                nm_razao_social=DEFAULT_TENANT_NAME,
                nm_fantasia=DEFAULT_TENANT_NAME,
                ds_cor_primaria=settings.DEFAULT_PRIMARY_COLOR,
                ds_cor_secundaria=settings.DEFAULT_SECONDARY_COLOR,
                fl_ativo=1,
            )
            db.add(tenant)
            db.flush()
            logger.info(f"Tenant padrão criado (slug={DEFAULT_TENANT_SLUG})")
        else:
            logger.info("Tenant padrão já existe; seed ignorado.")

        # Perfis
        perfis_map: dict[str, int] = {}
        for nome, desc in PERFIS:
            p = db.query(Perfil).filter(Perfil.ds_perfil == nome).first()
            if not p:
                p = Perfil(ds_perfil=nome, ds_descricao=desc)
                db.add(p)
                db.flush()
            perfis_map[nome] = p.id_perfil
        db.commit()

        # Usuário admin padrão vinculado ao tenant
        admin = db.query(User).filter(User.nm_login == ADMIN_LOGIN, User.id_tenant == tenant.id_tenant).first()
        if not admin:
            admin = User(
                id_tenant=tenant.id_tenant,
                nm_login=ADMIN_LOGIN,
                nm_usuario="Administrador",
                ds_email="admin@local",
                ds_senha_hash=hash_password(ADMIN_SENHA),
                ds_perfil="ADMIN",
                id_perfil=perfis_map.get("ADMIN"),
                fl_ativo=1,
                # Senha padrão admin/admin: exige troca no 1º login
                # (o login devolve 403 REQUIRE_PASSWORD_CHANGE e o
                # frontend abre o fluxo de troca de senha).
                fl_troca_senha=1,
                nr_conselho="CREFONO 12345",
                ds_especialidade="Fonoaudiologia",
            )
            db.add(admin)
            db.commit()
            logger.info(f"Usuário admin criado (login={ADMIN_LOGIN}, senha={ADMIN_SENHA}, tenant={tenant.slug})")
        else:
            logger.info("Usuário admin já existe; seed ignorado.")
    finally:
        if own_session:
            db.close()
