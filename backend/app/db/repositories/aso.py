# app/db/repositories/aso.py
"""Persistência do ASO.

A validade (dt_validade) é sempre recalculada aqui, em criar/atualizar/
finalizar, a partir de app/core/prazos_aso.py — nunca confia no valor
enviado pelo cliente.
"""
import json
from datetime import date, datetime, timezone

from sqlalchemy.orm import Session

from app.core.prazos_aso import calcular_dt_validade
from app.db.models import ASO, Empresa, Trabalhador
from app.schemas.aso import ASOCreate, ASOUpdate


def _validade_para(
    db: Session, id_trabalhador: int, id_empresa: int, ds_tipo: str, dt_aso: date
):
    empresa = db.query(Empresa).filter(Empresa.id_empresa == id_empresa).first()
    trabalhador = (
        db.query(Trabalhador).filter(Trabalhador.id_trabalhador == id_trabalhador).first()
    )
    return calcular_dt_validade(
        ds_tipo,
        dt_aso,
        grau_risco=empresa.nr_grau_risco if empresa else None,
        dt_nascimento=trabalhador.dt_nascimento if trabalhador else None,
    )


def get_by_id(db: Session, id_aso: int, id_tenant: int) -> ASO | None:
    return (
        db.query(ASO)
        .filter(ASO.id_aso == id_aso, ASO.id_tenant == id_tenant)
        .first()
    )


def listar(
    db: Session,
    id_tenant: int,
    id_trabalhador: int | None = None,
    id_empresa: int | None = None,
    ds_status: str | None = None,
) -> list[ASO]:
    query = db.query(ASO).filter(ASO.id_tenant == id_tenant)
    if id_trabalhador is not None:
        query = query.filter(ASO.id_trabalhador == id_trabalhador)
    if id_empresa is not None:
        query = query.filter(ASO.id_empresa == id_empresa)
    if ds_status:
        query = query.filter(ASO.ds_status == ds_status)
    return query.order_by(ASO.dt_aso.desc(), ASO.id_aso.desc()).all()


def ultimo_finalizado(db: Session, id_trabalhador: int, id_tenant: int) -> ASO | None:
    """Último ASO finalizado do trabalhador (para puxar dados do anterior)."""
    return (
        db.query(ASO)
        .filter(
            ASO.id_trabalhador == id_trabalhador,
            ASO.id_tenant == id_tenant,
            ASO.ds_status == "FINALIZADO",
        )
        .order_by(ASO.dt_aso.desc(), ASO.id_aso.desc())
        .first()
    )


def criar(db: Session, payload: ASOCreate, id_tenant: int, id_usuario: int) -> ASO:
    dt_aso = payload.dt_aso or date.today()
    trabalhador = (
        db.query(Trabalhador).filter(Trabalhador.id_trabalhador == payload.id_trabalhador).first()
    )
    aso = ASO(
        id_tenant=id_tenant,
        id_trabalhador=payload.id_trabalhador,
        id_empresa=trabalhador.id_empresa,
        id_usuario=id_usuario,
        ds_tipo=payload.ds_tipo,
        ds_resultado=payload.ds_resultado,
        ds_riscos=payload.ds_riscos,
        ds_exames_ids=json.dumps(payload.ds_exames_ids or []),
        ds_restricoes=payload.ds_restricoes,
        ds_observacoes=payload.ds_observacoes,
        dt_aso=dt_aso,
        dt_validade=_validade_para(
            db, payload.id_trabalhador, trabalhador.id_empresa, payload.ds_tipo, dt_aso
        ),
        ds_status="RASCUNHO",
    )
    db.add(aso)
    db.commit()
    db.refresh(aso)
    return aso


def atualizar(db: Session, aso: ASO, payload: ASOUpdate) -> ASO:
    data = payload.model_dump(exclude_unset=True)
    if "ds_exames_ids" in data and data["ds_exames_ids"] is not None:
        data["ds_exames_ids"] = json.dumps(data["ds_exames_ids"])
    for field, value in data.items():
        setattr(aso, field, value)
    # Validade depende de tipo/data: recalcula sempre que mudarem (ou sempre,
    # por segurança — é barato e determinístico).
    aso.dt_validade = _validade_para(
        db, aso.id_trabalhador, aso.id_empresa, aso.ds_tipo, aso.dt_aso
    )
    db.commit()
    db.refresh(aso)
    return aso


def finalizar(db: Session, aso: ASO) -> ASO:
    aso.ds_status = "FINALIZADO"
    aso.dt_finalizacao = datetime.now(timezone.utc)
    aso.dt_validade = _validade_para(
        db, aso.id_trabalhador, aso.id_empresa, aso.ds_tipo, aso.dt_aso
    )
    db.commit()
    db.refresh(aso)
    return aso


def exames_ids(aso: ASO) -> list[int]:
    if not aso.ds_exames_ids:
        return []
    try:
        parsed = json.loads(aso.ds_exames_ids)
        return [int(x) for x in parsed] if isinstance(parsed, list) else []
    except (ValueError, TypeError):
        return []
