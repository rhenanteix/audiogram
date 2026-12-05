# app/db/repositories/trabalhador.py
from sqlalchemy.orm import Session

from app.db.models import Trabalhador
from app.schemas.trabalhador import TrabalhadorCreate, TrabalhadorUpdate


def get_by_id(db: Session, id_trabalhador: int, id_tenant: int) -> Trabalhador | None:
    return (
        db.query(Trabalhador)
        .filter(
            Trabalhador.id_trabalhador == id_trabalhador,
            Trabalhador.id_tenant == id_tenant,
            Trabalhador.fl_ativo == 1,
        )
        .first()
    )


def get_by_cpf(db: Session, ds_cpf: str, id_tenant: int) -> Trabalhador | None:
    return (
        db.query(Trabalhador)
        .filter(
            Trabalhador.ds_cpf == ds_cpf,
            Trabalhador.id_tenant == id_tenant,
            Trabalhador.fl_ativo == 1,
        )
        .first()
    )


def listar(
    db: Session,
    id_tenant: int,
    id_empresa: int | None = None,
    busca: str | None = None,
) -> list[Trabalhador]:
    query = db.query(Trabalhador).filter(
        Trabalhador.id_tenant == id_tenant, Trabalhador.fl_ativo == 1
    )
    if id_empresa is not None:
        query = query.filter(Trabalhador.id_empresa == id_empresa)
    if busca:
        termo = f"%{busca.strip()}%"
        query = query.filter(Trabalhador.nm_trabalhador.ilike(termo))
    return query.order_by(Trabalhador.nm_trabalhador.asc()).all()


def criar(db: Session, payload: TrabalhadorCreate, id_tenant: int) -> Trabalhador:
    trabalhador = Trabalhador(
        id_tenant=id_tenant,
        id_empresa=payload.id_empresa,
        nm_trabalhador=payload.nm_trabalhador,
        ds_cpf=payload.ds_cpf,
        dt_nascimento=payload.dt_nascimento,
        ds_funcao=payload.ds_funcao,
        ds_setor=payload.ds_setor,
        dt_admissao=payload.dt_admissao,
        fl_ativo=1,
    )
    db.add(trabalhador)
    db.commit()
    db.refresh(trabalhador)
    return trabalhador


def atualizar(db: Session, trabalhador: Trabalhador, payload: TrabalhadorUpdate) -> Trabalhador:
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(trabalhador, field, value)
    db.commit()
    db.refresh(trabalhador)
    return trabalhador


def desativar(db: Session, trabalhador: Trabalhador) -> Trabalhador:
    trabalhador.fl_ativo = 0
    db.commit()
    db.refresh(trabalhador)
    return trabalhador
