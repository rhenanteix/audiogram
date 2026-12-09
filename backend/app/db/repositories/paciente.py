# app/db/repositories/paciente.py
from datetime import date, datetime
from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import func, or_

from app.db.models import Paciente, Queixa, Retorno, Encaminhamento, PlanoAcompanhamento, TimelineEvento, TipoEventoTimeline, Exame, Laudo, User, HistoricoEncaminhamento, TriagemAuditiva, Imitanciometria


# ── Helpers ────────────────────────────────────────────────────────────────────

def _parse_date(value) -> Optional[date]:
    if not value:
        return None
    if isinstance(value, date):
        return value
    try:
        return datetime.strptime(str(value)[:10], "%Y-%m-%d").date()
    except ValueError:
        return None


# ── Paciente ───────────────────────────────────────────────────────────────────

def get_paciente_por_id(db: Session, id_paciente: int) -> Optional[Paciente]:
    return db.query(Paciente).filter(Paciente.id_paciente == id_paciente).first()


def get_paciente_por_documento(db: Session, id_tenant: int, ds_documento: str) -> Optional[Paciente]:
    if not ds_documento:
        return None
    return db.query(Paciente).filter(
        Paciente.id_tenant == id_tenant,
        Paciente.ds_documento == ds_documento.strip(),
        Paciente.fl_ativo == 1
    ).first()


def buscar_pacientes(
    db: Session,
    id_tenant: int,
    nm_paciente: Optional[str] = None,
    ds_documento: Optional[str] = None,
    skip: int = 0,
    limit: int = 50,
) -> dict:
    q = db.query(Paciente).filter(Paciente.id_tenant == id_tenant, Paciente.fl_ativo == 1)
    if nm_paciente:
        q = q.filter(Paciente.nm_paciente.ilike(f"%{nm_paciente}%"))
    if ds_documento:
        q = q.filter(Paciente.ds_documento == ds_documento.strip())
    total = q.count()
    pacientes = q.order_by(Paciente.nm_paciente.asc()).offset(skip).limit(limit).all()
    items = []
    for p in pacientes:
        # Contar exames do paciente
        nr_exames = db.query(Exame).filter(Exame.id_paciente == p.id_paciente, Exame.ds_status != "ARQUIVADO").count()
        items.append({
            "id_paciente": p.id_paciente,
            "id_tenant": p.id_tenant,
            "nm_paciente": p.nm_paciente,
            "dt_nascimento": p.dt_nascimento,
            "ds_sexo": p.ds_sexo,
            "ds_documento": p.ds_documento,
            "ds_email": p.ds_email,
            "ds_telefone": p.ds_telefone,
            "ds_endereco": p.ds_endereco,
            "ds_observacoes": p.ds_observacoes,
            "fl_ativo": p.fl_ativo,
            "nr_exames": nr_exames,
            "dt_criacao": p.dt_criacao,
        })
    return {"total": total, "items": items}


def criar_paciente(
    db: Session,
    payload: dict,
    id_usuario: int,
    id_tenant: int,
) -> Paciente:
    paciente = Paciente(
        id_tenant=id_tenant,
        nm_paciente=payload["nm_paciente"].strip(),
        dt_nascimento=_parse_date(payload.get("dt_nascimento")),
        ds_sexo=payload.get("ds_sexo"),
        ds_documento=(payload.get("ds_documento") or "").strip() or None,
        ds_email=(payload.get("ds_email") or "").strip() or None,
        ds_telefone=(payload.get("ds_telefone") or "").strip() or None,
        ds_endereco=(payload.get("ds_endereco") or "").strip() or None,
        ds_observacoes=(payload.get("ds_observacoes") or "").strip() or None,
        fl_ativo=1,
    )
    db.add(paciente)
    db.flush()

    # Criar evento de timeline
    _criar_timeline_evento(db, paciente.id_paciente, id_usuario, id_tenant, TipoEventoTimeline.EXAME, None,
                           f"Paciente cadastrado: {paciente.nm_paciente}")

    db.commit()
    db.refresh(paciente)
    return paciente


def atualizar_paciente(
    db: Session,
    paciente: Paciente,
    payload: dict,
    id_usuario: int,
) -> Paciente:
    if "nm_paciente" in payload and payload["nm_paciente"]:
        paciente.nm_paciente = payload["nm_paciente"].strip()
    paciente.dt_nascimento = _parse_date(payload.get("dt_nascimento"))
    if "ds_sexo" in payload:
        paciente.ds_sexo = payload.get("ds_sexo")
    paciente.ds_documento = (payload.get("ds_documento") or "").strip() or None
    paciente.ds_email = (payload.get("ds_email") or "").strip() or None
    paciente.ds_telefone = (payload.get("ds_telefone") or "").strip() or None
    paciente.ds_endereco = (payload.get("ds_endereco") or "").strip() or None
    paciente.ds_observacoes = (payload.get("ds_observacoes") or "").strip() or None
    paciente.dt_atualizacao = datetime.utcnow()

    db.commit()
    db.refresh(paciente)
    return paciente


def arquivar_paciente(db: Session, paciente: Paciente, id_usuario: int) -> Paciente:
    """Arquiva (inativa) o paciente se não houver exames finalizados."""
    # Verificar se há exames finalizados
    exames_finalizados = db.query(Exame).filter(
        Exame.id_paciente == paciente.id_paciente,
        Exame.ds_status == "FINALIZADO"
    ).count()

    if exames_finalizados > 0:
        raise ValueError("Não é possível arquivar paciente com exames finalizados. Use inativação lógica se necessário.")

    paciente.fl_ativo = 0
    paciente.dt_atualizacao = datetime.utcnow()
    db.commit()
    db.refresh(paciente)
    return paciente


# ── Queixa ────────────────────────────────────────────────────────────────────

def get_queixa_por_id(db: Session, id_queixa: int) -> Optional[Queixa]:
    return db.query(Queixa).filter(Queixa.id_queixa == id_queixa).first()


def buscar_queixas_por_paciente(db: Session, id_paciente: int, id_tenant: int) -> List[Queixa]:
    return db.query(Queixa).filter(
        Queixa.id_paciente == id_paciente,
        Queixa.id_tenant == id_tenant,
        Queixa.fl_ativo == 1
    ).order_by(Queixa.dt_queixa.desc()).all()


def criar_queixa(
    db: Session,
    id_paciente: int,
    id_usuario: int,
    id_tenant: int,
    ds_queixa: str,
) -> Queixa:
    queixa = Queixa(
        id_tenant=id_tenant,
        id_paciente=id_paciente,
        id_usuario=id_usuario,
        ds_queixa=ds_queixa.strip(),
        fl_ativo=1,
    )
    db.add(queixa)
    db.flush()

    _criar_timeline_evento(db, id_paciente, id_usuario, id_tenant, TipoEventoTimeline.QUEIXA, queixa.id_queixa,
                           f"Queixa registrada: {ds_queixa[:100]}")

    db.commit()
    db.refresh(queixa)
    return queixa


def atualizar_queixa(db: Session, queixa: Queixa, ds_queixa: str, id_usuario: int) -> Queixa:
    queixa.ds_queixa = ds_queixa.strip()
    queixa.dt_atualizacao = datetime.utcnow()
    db.commit()
    db.refresh(queixa)
    return queixa


def arquivar_queixa(db: Session, queixa: Queixa) -> Queixa:
    queixa.fl_ativo = 0
    db.commit()
    db.refresh(queixa)
    return queixa


# ── Retorno ────────────────────────────────────────────────────────────────────

def get_retorno_por_id(db: Session, id_retorno: int) -> Optional[Retorno]:
    return db.query(Retorno).filter(Retorno.id_retorno == id_retorno).first()


def buscar_retornos_por_paciente(db: Session, id_paciente: int, id_tenant: int) -> List[Retorno]:
    return db.query(Retorno).filter(
        Retorno.id_paciente == id_paciente,
        Retorno.id_tenant == id_tenant,
        Retorno.fl_ativo == 1
    ).order_by(Retorno.dt_retorno.desc()).all()


def criar_retorno(
    db: Session,
    id_paciente: int,
    id_usuario: int,
    id_tenant: int,
    ds_retorno: str,
    id_exame_origem: Optional[int] = None,
) -> Retorno:
    retorno = Retorno(
        id_tenant=id_tenant,
        id_paciente=id_paciente,
        id_usuario=id_usuario,
        ds_retorno=ds_retorno.strip(),
        id_exame_origem=id_exame_origem,
        fl_ativo=1,
    )
    db.add(retorno)
    db.flush()

    _criar_timeline_evento(db, id_paciente, id_usuario, id_tenant, TipoEventoTimeline.RETORNO, retorno.id_retorno,
                           f"Retorno registrado: {ds_retorno[:100]}")

    db.commit()
    db.refresh(retorno)
    return retorno


def atualizar_retorno(db: Session, retorno: Retorno, ds_retorno: str, id_usuario: int) -> Retorno:
    retorno.ds_retorno = ds_retorno.strip()
    retorno.dt_atualizacao = datetime.utcnow()
    db.commit()
    db.refresh(retorno)
    return retorno


def arquivar_retorno(db: Session, retorno: Retorno) -> Retorno:
    retorno.fl_ativo = 0
    db.commit()
    db.refresh(retorno)
    return retorno


# ── Encaminhamento ────────────────────────────────────────────────────────────

def get_encaminhamento_por_id(db: Session, id_encaminhamento: int) -> Optional[Encaminhamento]:
    return db.query(Encaminhamento).filter(Encaminhamento.id_encaminhamento == id_encaminhamento).first()


def buscar_encaminhamentos_por_paciente(db: Session, id_paciente: int, id_tenant: int) -> List[Encaminhamento]:
    return db.query(Encaminhamento).filter(
        Encaminhamento.id_paciente == id_paciente,
        Encaminhamento.id_tenant == id_tenant,
        Encaminhamento.fl_ativo == 1
    ).order_by(Encaminhamento.dt_encaminhamento.desc()).all()


def criar_encaminhamento(
    db: Session,
    id_paciente: int,
    id_usuario: int,
    id_tenant: int,
    ds_destino: str,
    ds_motivo: Optional[str] = None,
    ds_prioridade: str = "NORMAL",
    ds_tipo_origem: Optional[str] = None,
    id_origem: Optional[int] = None,
) -> Encaminhamento:
    encaminhamento = Encaminhamento(
        id_tenant=id_tenant,
        id_paciente=id_paciente,
        id_usuario=id_usuario,
        ds_destino=ds_destino.strip(),
        ds_motivo=ds_motivo.strip() if ds_motivo else None,
        ds_status="PENDENTE",
        ds_prioridade=ds_prioridade,
        ds_tipo_origem=ds_tipo_origem,
        id_origem=id_origem,
        fl_ativo=1,
    )
    db.add(encaminhamento)
    db.flush()

    # Criar entrada no histórico
    historico = HistoricoEncaminhamento(
        id_encaminhamento=encaminhamento.id_encaminhamento,
        id_tenant=id_tenant,
        id_usuario=id_usuario,
        ds_status_anterior=None,
        ds_status_novo="PENDENTE",
        ds_observacao="Encaminhamento criado",
    )
    db.add(historico)

    _criar_timeline_evento(db, id_paciente, id_usuario, id_tenant, TipoEventoTimeline.ENCAMINHAMENTO, encaminhamento.id_encaminhamento,
                           f"Encaminhamento para: {ds_destino}")

    db.commit()
    db.refresh(encaminhamento)
    return encaminhamento


def atualizar_encaminhamento(
    db: Session,
    encaminhamento: Encaminhamento,
    ds_destino: Optional[str] = None,
    ds_motivo: Optional[str] = None,
    ds_status: Optional[str] = None,
    ds_prioridade: Optional[str] = None,
    ds_tipo_origem: Optional[str] = None,
    id_origem: Optional[int] = None,
    id_usuario: Optional[int] = None,
) -> Encaminhamento:
    # Registrar mudança de status no histórico
    if ds_status is not None and ds_status != encaminhamento.ds_status:
        historico = HistoricoEncaminhamento(
            id_encaminhamento=encaminhamento.id_encaminhamento,
            id_tenant=encaminhamento.id_tenant,
            id_usuario=id_usuario or encaminhamento.id_usuario,
            ds_status_anterior=encaminhamento.ds_status,
            ds_status_novo=ds_status,
            ds_observacao=f"Status alterado de {encaminhamento.ds_status} para {ds_status}",
        )
        db.add(historico)
        # Se status for REALIZADO ou CANCELADO, definir dt_resolucao
        if ds_status in ("REALIZADO", "CANCELADO", "RECUSADO"):
            encaminhamento.dt_resolucao = datetime.utcnow()

    if ds_destino is not None:
        encaminhamento.ds_destino = ds_destino.strip()
    if ds_motivo is not None:
        encaminhamento.ds_motivo = ds_motivo.strip()
    if ds_status is not None:
        encaminhamento.ds_status = ds_status
    if ds_prioridade is not None:
        encaminhamento.ds_prioridade = ds_prioridade
    if ds_tipo_origem is not None:
        encaminhamento.ds_tipo_origem = ds_tipo_origem
    if id_origem is not None:
        encaminhamento.id_origem = id_origem
    encaminhamento.dt_atualizacao = datetime.utcnow()
    db.commit()
    db.refresh(encaminhamento)
    return encaminhamento


def arquivar_encaminhamento(db: Session, encaminhamento: Encaminhamento) -> Encaminhamento:
    encaminhamento.fl_ativo = 0
    db.commit()
    db.refresh(encaminhamento)
    return encaminhamento


# ── PlanoAcompanhamento ──────────────────────────────────────────────────────

def get_plano_por_id(db: Session, id_plano: int) -> Optional[PlanoAcompanhamento]:
    return db.query(PlanoAcompanhamento).filter(PlanoAcompanhamento.id_plano == id_plano).first()


def buscar_planos_por_paciente(db: Session, id_paciente: int, id_tenant: int) -> List[PlanoAcompanhamento]:
    return db.query(PlanoAcompanhamento).filter(
        PlanoAcompanhamento.id_paciente == id_paciente,
        PlanoAcompanhamento.id_tenant == id_tenant,
        PlanoAcompanhamento.fl_ativo == 1
    ).order_by(PlanoAcompanhamento.dt_plano.desc()).all()


def criar_plano(
    db: Session,
    id_paciente: int,
    id_usuario: int,
    id_tenant: int,
    ds_plano: str,
    dt_proximo_retorno: Optional[str] = None,
) -> PlanoAcompanhamento:
    plano = PlanoAcompanhamento(
        id_tenant=id_tenant,
        id_paciente=id_paciente,
        id_usuario=id_usuario,
        ds_plano=ds_plano.strip(),
        ds_status="EM_ANDAMENTO",
        dt_proximo_retorno=_parse_date(dt_proximo_retorno),
        fl_ativo=1,
    )
    db.add(plano)
    db.flush()

    _criar_timeline_evento(db, id_paciente, id_usuario, id_tenant, TipoEventoTimeline.PLANO, plano.id_plano,
                           f"Plano de acompanhamento criado: {ds_plano[:100]}")

    db.commit()
    db.refresh(plano)
    return plano


def atualizar_plano(
    db: Session,
    plano: PlanoAcompanhamento,
    ds_plano: Optional[str] = None,
    ds_status: Optional[str] = None,
    dt_proximo_retorno: Optional[str] = None,
) -> PlanoAcompanhamento:
    if ds_plano is not None:
        plano.ds_plano = ds_plano.strip()
    if ds_status is not None:
        plano.ds_status = ds_status
    if dt_proximo_retorno is not None:
        plano.dt_proximo_retorno = _parse_date(dt_proximo_retorno)
    plano.dt_atualizacao = datetime.utcnow()
    db.commit()
    db.refresh(plano)
    return plano


def arquivar_plano(db: Session, plano: PlanoAcompanhamento) -> PlanoAcompanhamento:
    plano.fl_ativo = 0
    db.commit()
    db.refresh(plano)
    return plano


# ── TimelineEvento ───────────────────────────────────────────────────────────

def buscar_timeline_por_paciente(
    db: Session,
    id_paciente: int,
    id_tenant: int,
    tipos: Optional[List[str]] = None,
    skip: int = 0,
    limit: int = 100,
) -> List[TimelineEvento]:
    q = db.query(TimelineEvento).filter(
        TimelineEvento.id_paciente == id_paciente,
        TimelineEvento.id_tenant == id_tenant,
        TimelineEvento.fl_ativo == 1,
    )
    if tipos:
        q = q.filter(TimelineEvento.ds_tipo.in_(tipos))
    return q.order_by(TimelineEvento.dt_evento.desc()).offset(skip).limit(limit).all()


def _criar_timeline_evento(
    db: Session,
    id_paciente: int,
    id_usuario: int,
    id_tenant: int,
    ds_tipo: TipoEventoTimeline,
    id_referencia: Optional[int],
    ds_resumo: str,
    ds_detalhes: Optional[str] = None,
) -> TimelineEvento:
    evento = TimelineEvento(
        id_tenant=id_tenant,
        id_paciente=id_paciente,
        id_usuario=id_usuario,
        ds_tipo=ds_tipo,
        id_referencia=id_referencia,
        ds_resumo=ds_resumo[:500] if ds_resumo else None,
        ds_detalhes=ds_detalhes,
        fl_ativo=1,
    )
    db.add(evento)
    return evento


# ── Helpers para Timeline composta ───────────────────────────────────────────

def montar_timeline_completa(db: Session, id_paciente: int, id_tenant: int) -> List[dict]:
    """Monta a timeline completa combinando exames, laudos, queixas, retornos, encaminhamentos, planos, triagens e imitanciometrias."""
    timeline = []

    # Exames
    exames = db.query(Exame).filter(
        Exame.id_paciente == id_paciente,
        Exame.id_tenant == id_tenant,
    ).order_by(Exame.dt_exame.desc()).all()
    for e in exames:
        nr_laudos = db.query(Laudo).filter(Laudo.id_exame == e.id_exame, Laudo.ds_status == "ATIVO").count()
        timeline.append({
            "tipo": "EXAME",
            "id_referencia": e.id_exame,
            "dt_evento": e.dt_exame,
            "ds_resumo": f"Exame: {e.ds_tipo} - {e.ds_status}",
            "ds_detalhes": f"Paciente: {e.nm_paciente}. Status: {e.ds_status}. Laudos: {nr_laudos}",
            "id_usuario": e.id_usuario,
        })

    # Queixas
    queixas = buscar_queixas_por_paciente(db, id_paciente, id_tenant)
    for q in queixas:
        timeline.append({
            "tipo": "QUEIXA",
            "id_referencia": q.id_queixa,
            "dt_evento": q.dt_queixa,
            "ds_resumo": f"Queixa: {q.ds_queixa[:100]}",
            "ds_detalhes": q.ds_queixa,
            "id_usuario": q.id_usuario,
        })

    # Retornos
    retornos = buscar_retornos_por_paciente(db, id_paciente, id_tenant)
    for r in retornos:
        timeline.append({
            "tipo": "RETORNO",
            "id_referencia": r.id_retorno,
            "dt_evento": r.dt_retorno,
            "ds_resumo": f"Retorno: {r.ds_retorno[:100]}",
            "ds_detalhes": r.ds_retorno,
            "id_usuario": r.id_usuario,
        })

    # Encaminhamentos
    encaminhamentos = buscar_encaminhamentos_por_paciente(db, id_paciente, id_tenant)
    for e in encaminhamentos:
        timeline.append({
            "tipo": "ENCAMINHAMENTO",
            "id_referencia": e.id_encaminhamento,
            "dt_evento": e.dt_encaminhamento,
            "ds_resumo": f"Encaminhamento: {e.ds_destino} ({e.ds_status})",
            "ds_detalhes": e.ds_motivo,
            "id_usuario": e.id_usuario,
        })

    # Planos
    planos = buscar_planos_por_paciente(db, id_paciente, id_tenant)
    for p in planos:
        timeline.append({
            "tipo": "PLANO",
            "id_referencia": p.id_plano,
            "dt_evento": p.dt_plano,
            "ds_resumo": f"Plano: {p.ds_plano[:100]} ({p.ds_status})",
            "ds_detalhes": p.ds_plano,
            "id_usuario": p.id_usuario,
        })

    # Triagens Auditivas
    triagens = db.query(TriagemAuditiva).filter(
        TriagemAuditiva.id_paciente == id_paciente,
        TriagemAuditiva.id_tenant == id_tenant,
        TriagemAuditiva.fl_ativo == 1,
    ).order_by(TriagemAuditiva.dt_triagem.desc()).all()
    for t in triagens:
        timeline.append({
            "tipo": "TRIAGEM",
            "id_referencia": t.id_triagem,
            "dt_evento": t.dt_triagem,
            "ds_resumo": f"Triagem: {t.ds_tipo.value} - {t.ds_resultado_global or t.ds_status.value}",
            "ds_detalhes": f"Tipo: {t.ds_tipo.value}. Resultado: {t.ds_resultado_global or 'N/A'}. Observações: {t.ds_observacoes or 'N/A'}",
            "id_usuario": t.id_usuario,
        })

    # Imitanciometrias
    imitanciometrias = db.query(Imitanciometria).filter(
        Imitanciometria.id_paciente == id_paciente,
        Imitanciometria.id_tenant == id_tenant,
        Imitanciometria.fl_ativo == 1,
    ).order_by(Imitanciometria.dt_imitanciometria.desc()).all()
    for i in imitanciometrias:
        timeline.append({
            "tipo": "IMITANCIOMETRIA",
            "id_referencia": i.id_imitanciometria,
            "dt_evento": i.dt_imitanciometria,
            "ds_resumo": f"Imitanciometria: {i.ds_tipo.value} - {i.ds_status}",
            "ds_detalhes": f"Tipo: {i.ds_tipo.value}. Cond. Meato OD: {i.ds_condicao_meato_od or 'N/A'}. Cond. Meato OE: {i.ds_condicao_meato_oe or 'N/A'}. Observações: {i.ds_observacoes or 'N/A'}",
            "id_usuario": i.id_usuario,
        })

    # Ordenar por data desc
    timeline.sort(key=lambda x: x["dt_evento"], reverse=True)
    return timeline