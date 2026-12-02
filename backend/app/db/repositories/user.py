# app/db/repositories/user.py
from sqlalchemy.orm import Session

from app.db.models import User, Perfil
from app.schemas.user import UserCreate
from app.core.security import hash_password


def get_by_login(db: Session, login: str) -> User | None:
    return (
        db.query(User)
        .filter(User.nm_login == login, User.fl_ativo == 1)
        .first()
    )


def get_by_login_and_tenant(db: Session, login: str, id_tenant: int) -> User | None:
    return (
        db.query(User)
        .filter(User.nm_login == login, User.id_tenant == id_tenant, User.fl_ativo == 1)
        .first()
    )


def get_by_id(db: Session, id_user: int) -> User | None:
    return db.query(User).filter(
        User.id_usuario == id_user,
        User.fl_ativo == 1
    ).first()


def create_user(db: Session, payload: UserCreate) -> User:
    perfil_db = db.query(Perfil).filter(Perfil.ds_perfil == payload.ds_perfil).first()

    new_user = User(
        id_tenant=payload.id_tenant,
        nm_login=payload.nm_login.lower(),
        nm_usuario=payload.nm_usuario,
        ds_email=payload.ds_email,
        ds_senha_hash=hash_password(payload.ds_senha),
        ds_perfil=payload.ds_perfil,
        id_perfil=perfil_db.id_perfil if perfil_db else None,
        fl_ativo=1,
        nr_conselho=payload.nr_conselho,
        ds_especialidade=payload.ds_especialidade,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user
