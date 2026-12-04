# app/db/repositories/prontuario.py
import json
from datetime import date, datetime
from typing import Optional

from sqlalchemy.orm import Session

from app.db.models import Exame, Laudo
from app.schemas.prontuario import ProntuarioCreate
from app.db.repositories.exame import _parse_date, salvar_laudo


def get_prontuario_por_id(db: Session, id_exame: int) -> Optional[Exame]:
    return db.query(Exame).filter(Exame.id_exame == id_exame).first()


def criar_prontuario(
    db: Session,
    payload: ProntuarioCreate,
    id_usuario: int,
    id_tenant: int,
) -> Exame:
    exame = Exame(
        id_tenant=id_tenant,
        id_paciente=payload.id_paciente,
        nm_paciente=payload.nm_paciente,
        dt_nascimento_paciente=_parse_date(payload.dt_nascimento_paciente),
        id_usuario=id_usuario,
        id_atendimento=payload.id_atendimento,
        ds_tipo=payload.ds_tipo,
        ds_queixa_principal=payload.ds_queixa_principal,
        ds_observacoes=payload.ds_observacoes,
        ds_dados=json.dumps(payload.ds_dados or {}, ensure_ascii=False),
        ds_status="RASCUNHO",
    )
    db.add(exame)
    db.commit()
    db.refresh(exame)
    return exame


def atualizar_prontuario(db: Session, exame: Exame, payload: ProntuarioCreate) -> Exame:
    exame.nm_paciente = payload.nm_paciente
    exame.dt_nascimento_paciente = _parse_date(payload.dt_nascimento_paciente)
    exame.id_atendimento = payload.id_atendimento
    exame.ds_queixa_principal = payload.ds_queixa_principal
    exame.ds_observacoes = payload.ds_observacoes
    exame.ds_dados = json.dumps(payload.ds_dados or {}, ensure_ascii=False)
    db.commit()
    db.refresh(exame)
    return exame


def finalizar_prontuario(db: Session, exame: Exame) -> Exame:
    exame.ds_status = "FINALIZADO"
    db.commit()
    db.refresh(exame)
    return exame


def buscar_prontuarios_gerencial(
    db: Session,
    id_tenant: int,
    ds_tipo: Optional[str] = None,
    nm_paciente: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> dict:
    q = db.query(Exame).filter(Exame.id_tenant == id_tenant)
    if ds_tipo:
        q = q.filter(Exame.ds_tipo == ds_tipo)
    if nm_paciente:
        q = q.filter(Exame.nm_paciente.ilike(f"%{nm_paciente}%"))
    total = q.count()
    exames = q.order_by(Exame.dt_exame.desc()).offset(skip).limit(limit).all()
    items = []
    for e in exames:
        nr_laudos = (
            db.query(Laudo)
            .filter(Laudo.id_exame == e.id_exame, Laudo.ds_status == "ATIVO")
            .count()
        )
        items.append(
            {
                "id_exame": e.id_exame,
                "id_paciente": e.id_paciente,
                "nm_paciente": e.nm_paciente,
                "ds_tipo": e.ds_tipo,
                "ds_status": e.ds_status,
                "dt_exame": e.dt_exame,
                "nr_laudos": nr_laudos,
            }
        )
    return {"total": total, "items": items}


def listar_laudos_por_exame(db: Session, id_exame: int) -> list:
    return (
        db.query(Laudo)
        .filter(Laudo.id_exame == id_exame, Laudo.ds_status == "ATIVO")
        .order_by(Laudo.dt_geracao.desc())
        .all()
    )


def salvar_laudo_prontuario(
    db: Session,
    id_exame: int,
    id_usuario: int,
    pdf_bytes: bytes,
    nm_arquivo: str,
) -> Laudo:
    return salvar_laudo(db, id_exame, id_usuario, pdf_bytes, nm_arquivo)