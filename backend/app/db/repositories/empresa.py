# app/db/repositories/empresa.py
from sqlalchemy.orm import Session

from app.db.models import Empresa
from app.schemas.empresa import EmpresaCreate, EmpresaUpdate


def get_by_id(db: Session, id_empresa: int, id_tenant: int) -> Empresa | None:
    return (
        db.query(Empresa)
        .filter(
            Empresa.id_empresa == id_empresa,
            Empresa.id_tenant == id_tenant,
            Empresa.fl_ativo == 1,
        )
        .first()
    )


def get_by_cnpj(db: Session, ds_cnpj: str, id_tenant: int) -> Empresa | None:
    if not ds_cnpj:
        return None
    return (
        db.query(Empresa)
        .filter(
            Empresa.ds_cnpj == ds_cnpj,
            Empresa.id_tenant == id_tenant,
            Empresa.fl_ativo == 1,
        )
        .first()
    )


def listar(db: Session, id_tenant: int, busca: str | None = None) -> list[Empresa]:
    query = db.query(Empresa).filter(
        Empresa.id_tenant == id_tenant, Empresa.fl_ativo == 1
    )
    if busca:
        termo = f"%{busca.strip()}%"
        query = query.filter(
            (Empresa.nm_razao_social.ilike(termo)) | (Empresa.nm_fantasia.ilike(termo))
        )
    return query.order_by(Empresa.nm_fantasia.asc(), Empresa.nm_razao_social.asc()).all()


def criar(db: Session, payload: EmpresaCreate, id_tenant: int) -> Empresa:
    empresa = Empresa(
        id_tenant=id_tenant,
        nm_razao_social=payload.nm_razao_social,
        nm_fantasia=payload.nm_fantasia,
        ds_cnpj=payload.ds_cnpj,
        ds_cnae=payload.ds_cnae,
        nr_grau_risco=payload.nr_grau_risco,
        ds_email=payload.ds_email,
        ds_telefone=payload.ds_telefone,
        ds_endereco=payload.ds_endereco,
        fl_ativo=1,
    )
    db.add(empresa)
    db.commit()
    db.refresh(empresa)
    return empresa


def atualizar(db: Session, empresa: Empresa, payload: EmpresaUpdate) -> Empresa:
    data = payload.model_dump(exclude_unset=True)
    for field, value in data.items():
        setattr(empresa, field, value)
    db.commit()
    db.refresh(empresa)
    return empresa


def desativar(db: Session, empresa: Empresa) -> Empresa:
    empresa.fl_ativo = 0
    db.commit()
    db.refresh(empresa)
    return empresa
