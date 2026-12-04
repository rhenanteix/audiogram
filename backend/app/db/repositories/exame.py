# app/db/repositories/exame.py
import hashlib
from datetime import date, datetime, timedelta
from typing import Optional
from sqlalchemy.orm import Session

from app.db.models import Exame, ResultadoAudio, Laudo
from app.schemas.exame import ExameAudiometriaCreate


def _parse_date(value) -> Optional[date]:
    if not value:
        return None
    if isinstance(value, date):
        return value
    try:
        return datetime.strptime(str(value)[:10], "%Y-%m-%d").date()
    except ValueError:
        return None


def get_dashboard_stats(db: Session, id_tenant: int) -> dict:
    audiometrias = (
        db.query(Exame)
        .filter(Exame.id_tenant == id_tenant, Exame.ds_tipo == "AUDIOMETRIA")
        .count()
    )
    laudos = (
        db.query(Laudo)
        .join(Exame, Laudo.id_exame == Exame.id_exame)
        .filter(Exame.id_tenant == id_tenant, Laudo.ds_status == "ATIVO")
        .count()
    )
    return {
        "audiometrias": audiometrias,
        "laudos_gerados": laudos,
    }


def buscar_exames_gerencial(
    db: Session,
    id_tenant: int,
    id_paciente: Optional[int] = None,
    id_atendimento: Optional[int] = None,
    nm_paciente: Optional[str] = None,
    dt_inicio: Optional[str] = None,
    dt_fim: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> dict:
    q = db.query(Exame).filter(Exame.id_tenant == id_tenant)
    if id_paciente is not None:
        q = q.filter(Exame.id_paciente == id_paciente)
    if id_atendimento is not None:
        q = q.filter(Exame.id_atendimento == id_atendimento)
    if nm_paciente:
        q = q.filter(Exame.nm_paciente.ilike(f"%{nm_paciente}%"))
    if dt_inicio:
        q = q.filter(Exame.dt_exame >= _parse_date(dt_inicio))
    if dt_fim:
        fim = _parse_date(dt_fim)
        if fim:
            q = q.filter(Exame.dt_exame < datetime(fim.year, fim.month, fim.day) + timedelta(days=1))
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
                "id_tenant": e.id_tenant,
                "id_paciente": e.id_paciente,
                "id_atendimento": e.id_atendimento,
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


def get_laudo_por_id(db: Session, id_laudo: int) -> Optional[Laudo]:
    return db.query(Laudo).filter(Laudo.id_laudo == id_laudo).first()


_RESULTADO_FIELDS = [
    "od_va_250", "od_va_500", "od_va_750", "od_va_1000", "od_va_1500",
    "od_va_2000", "od_va_3000", "od_va_4000", "od_va_6000", "od_va_8000",
    "od_vo_500", "od_vo_1000", "od_vo_2000", "od_vo_3000", "od_vo_4000",
    "oe_va_250", "oe_va_500", "oe_va_750", "oe_va_1000", "oe_va_1500",
    "oe_va_2000", "oe_va_3000", "oe_va_4000", "oe_va_6000", "oe_va_8000",
    "oe_vo_500", "oe_vo_1000", "oe_vo_2000", "oe_vo_3000", "oe_vo_4000",
    "od_lrf", "od_iprf_mon", "od_iprf_int",
    "od_iprf_dis", "od_iprf_dis_db",
    "od_iprf_tri", "od_iprf_tri_db",
    "od_sdt",
    "oe_lrf", "oe_iprf_mon", "oe_iprf_int",
    "oe_iprf_dis", "oe_iprf_dis_db",
    "oe_iprf_tri", "oe_iprf_tri_db",
    "oe_sdt",
    "od_mask_va", "od_mask_vo", "od_mask_lrf", "od_mask_iprf",
    "oe_mask_va", "oe_mask_vo", "oe_mask_lrf", "oe_mask_iprf",
    "od_va_250_nr", "od_va_500_nr", "od_va_750_nr", "od_va_1000_nr", "od_va_1500_nr",
    "od_va_2000_nr", "od_va_3000_nr", "od_va_4000_nr", "od_va_6000_nr", "od_va_8000_nr",
    "od_vo_500_nr", "od_vo_1000_nr", "od_vo_2000_nr", "od_vo_3000_nr", "od_vo_4000_nr",
    "oe_va_250_nr", "oe_va_500_nr", "oe_va_750_nr", "oe_va_1000_nr", "oe_va_1500_nr",
    "oe_va_2000_nr", "oe_va_3000_nr", "oe_va_4000_nr", "oe_va_6000_nr", "oe_va_8000_nr",
    "oe_vo_500_nr", "oe_vo_1000_nr", "oe_vo_2000_nr", "oe_vo_3000_nr", "oe_vo_4000_nr",
    "nr_media_od", "nr_media_oe",
    "ds_class_od", "ds_class_oe",
    "ds_tipo_od", "ds_tipo_oe",
    "ds_conclusao",
]


def get_exame_por_id(db: Session, id_exame: int) -> Optional[Exame]:
    return db.query(Exame).filter(Exame.id_exame == id_exame).first()


def get_exame_por_atendimento(db: Session, cd_atendimento: int, id_tenant: int) -> Optional[Exame]:
    return (
        db.query(Exame)
        .filter(
            Exame.id_atendimento == cd_atendimento,
            Exame.id_tenant == id_tenant,
            Exame.ds_tipo == "AUDIOMETRIA",
        )
        .order_by(Exame.dt_exame.desc())
        .first()
    )


def criar_exame_audiometria(
    db: Session,
    payload: ExameAudiometriaCreate,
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
        ds_tipo="AUDIOMETRIA",
        ds_queixa_principal=payload.ds_queixa_principal,
        fl_cae_od_obstruido=payload.fl_cae_od_obstruido,
        fl_cae_oe_obstruido=payload.fl_cae_oe_obstruido,
        ds_observacoes=payload.ds_observacoes,
        ds_status="RASCUNHO",
    )
    db.add(exame)
    db.flush()

    _criar_resultado(db, exame.id_exame, payload)

    db.commit()
    db.refresh(exame)
    return exame


def atualizar_exame_audiometria(
    db: Session,
    exame: Exame,
    payload: ExameAudiometriaCreate,
) -> Exame:
    exame.nm_paciente = payload.nm_paciente
    exame.ds_queixa_principal = payload.ds_queixa_principal
    exame.fl_cae_od_obstruido = payload.fl_cae_od_obstruido
    exame.fl_cae_oe_obstruido = payload.fl_cae_oe_obstruido
    exame.ds_observacoes = payload.ds_observacoes

    if exame.resultado_audio:
        for field in _RESULTADO_FIELDS:
            setattr(exame.resultado_audio, field, getattr(payload, field, None))
    else:
        _criar_resultado(db, exame.id_exame, payload)

    db.commit()
    db.refresh(exame)
    return exame


def get_status_por_atendimentos(
    db: Session, id_tenant: int, cd_atendimentos: list[int]
) -> dict[int, dict]:
    if not cd_atendimentos:
        return {}
    rows = (
        db.query(Exame.id_atendimento, Exame.ds_tipo, Exame.ds_status, Exame.id_exame)
        .filter(Exame.id_tenant == id_tenant, Exame.id_atendimento.in_(cd_atendimentos))
        .all()
    )
    result: dict[int, dict] = {}
    for row in rows:
        cd = row.id_atendimento
        existing = result.get(cd)
        if not existing or row.ds_status == "FINALIZADO":
            result[cd] = {
                "id_exame": row.id_exame,
                "ds_tipo": row.ds_tipo,
                "ds_status": row.ds_status,
            }
    return result


def finalizar_exame(db: Session, exame: Exame) -> Exame:
    exame.ds_status = "FINALIZADO"
    db.commit()
    db.refresh(exame)
    return exame


def salvar_laudo(
    db: Session,
    id_exame: int,
    id_usuario: int,
    pdf_bytes: bytes,
    nm_arquivo: str,
) -> Laudo:
    laudo = Laudo(
        id_exame=id_exame,
        id_usuario_gerou=id_usuario,
        nm_arquivo=nm_arquivo,
        bl_pdf=pdf_bytes,
        nr_tamanho_bytes=len(pdf_bytes),
        ds_hash_sha256=hashlib.sha256(pdf_bytes).hexdigest(),
        ds_status="ATIVO",
    )
    db.add(laudo)
    db.commit()
    db.refresh(laudo)
    return laudo


# ── helpers ──────────────────────────────────────────────────────────────────


def _criar_resultado(db: Session, id_exame: int, payload: ExameAudiometriaCreate) -> None:
    resultado = ResultadoAudio(id_exame=id_exame)
    for field in _RESULTADO_FIELDS:
        setattr(resultado, field, getattr(payload, field, None))
    db.add(resultado)
