# app/api/v1/pacientes.py
from fastapi import APIRouter, Depends, HTTPException, Query, status, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional, List
import io
import logging
import secrets
import string

from app.dependencies import get_db, get_current_user, require_escrita, get_current_tenant
from app.db.models import User, Tenant, Paciente, Exame, Laudo
from app.db.repositories import paciente as repo
from app.schemas.paciente import (
    PacienteCreate,
    PacienteUpdate,
    PacienteResponse,
    PacienteGerencialResponse,
    QueixaCreate,
    QueixaResponse,
    RetornoCreate,
    RetornoResponse,
    EncaminhamentoCreate,
    EncaminhamentoUpdate,
    EncaminhamentoResponse,
    HistoricoEncaminhamentoResponse,
    PlanoAcompanhamentoCreate,
    PlanoAcompanhamentoUpdate,
    PlanoAcompanhamentoResponse,
    TimelineEventoResponse,
    TimelineCompletaResponse,
    ComparacaoResponse,
    HistoricoPacienteResponse,
    PrioridadeEncaminhamento,
    TipoOrigemEncaminhamento,
)
from app.pdf.audiometria import gerar_pdf_audiometria
from app.core.licensing import has_feature
from app.ee.audit import record_audit, client_ip, ACAO_CREATE, ACAO_UPDATE, ACAO_EXPORT

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/pacientes", tags=["Pacientes"])


# ── CRUD Pacientes ─────────────────────────────────────────────────────────────

@router.get("", response_model=PacienteGerencialResponse)
def buscar_pacientes(
    nm_paciente: Optional[str] = Query(None, description="Nome do paciente (parcial)"),
    ds_documento: Optional[str] = Query(None, description="CPF/CNS do paciente"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    return repo.buscar_pacientes(
        db, current_tenant.id_tenant, nm_paciente, ds_documento, skip, limit
    )


@router.post("", response_model=PacienteResponse, status_code=status.HTTP_201_CREATED)
def criar_paciente(
    payload: PacienteCreate,
    request: Request,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    # Gerar documento aleatorio (AUD-XXXXXX) quando nao fornecido
    documento = payload.ds_documento
    if not documento:
        for _ in range(10):
            candidato = "AUD-" + "".join(secrets.choice(string.digits) for _ in range(6))
            existente = repo.get_paciente_por_documento(db, current_tenant.id_tenant, candidato)
            if not existente:
                documento = candidato
                break
        if not documento:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Não foi possível gerar um documento único para o paciente.",
            )

    # Verificar duplicidade por documento
    if documento:
        existente = repo.get_paciente_por_documento(db, current_tenant.id_tenant, documento)
        if existente:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail={
                    "message": "Já existe um paciente com este documento.",
                    "paciente_existente": {
                        "id_paciente": existente.id_paciente,
                        "nm_paciente": existente.nm_paciente,
                        "dt_nascimento": existente.dt_nascimento,
                    }
                }
            )

    dados = payload.model_dump()
    dados["ds_documento"] = documento
    paciente = repo.criar_paciente(db, dados, current_user.id_usuario, current_tenant.id_tenant)
    return paciente


@router.get("/{id_paciente}", response_model=PacienteResponse)
def buscar_paciente(
    id_paciente: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")
    return paciente


@router.put("/{id_paciente}", response_model=PacienteResponse)
def atualizar_paciente(
    id_paciente: int,
    payload: PacienteUpdate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")
    return repo.atualizar_paciente(db, paciente, payload.model_dump(exclude_unset=True), current_user.id_usuario)


@router.delete("/{id_paciente}", status_code=status.HTTP_204_NO_CONTENT)
def arquivar_paciente(
    id_paciente: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")
    try:
        repo.arquivar_paciente(db, paciente, current_user.id_usuario)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


# ── Timeline ───────────────────────────────────────────────────────────────────

@router.get("/{id_paciente}/timeline", response_model=TimelineCompletaResponse)
def buscar_timeline(
    id_paciente: int,
    tipos: Optional[List[str]] = Query(None, description="Filtrar por tipos: EXAME,QUEIXA,RETORNO,ENCAMINHAMENTO,PLANO,TRIAGEM,IMITANCIOMETRIA"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")

    # Montar timeline composta (exames, laudos, queixas, retornos, encaminhamentos, planos, triagens, imitanciometrias)
    timeline_items = []
    try:
        timeline_items = repo.montar_timeline_completa(db, id_paciente, current_tenant.id_tenant)
    except Exception as e:
        logger.warning("Erro ao montar timeline completa: %s", e)
        try:
            timeline_items = _montar_timeline_basica(db, id_paciente, current_tenant.id_tenant)
        except Exception as e2:
            logger.warning("Erro ao montar timeline basica: %s", e2)
            timeline_items = []

    # Filtrar por tipos se especificado
    if tipos:
        timeline_items = [item for item in timeline_items if item.get("tipo") in tipos]

    # Paginação
    total = len(timeline_items)
    items = timeline_items[skip:skip + limit]

    return {"items": items}


def _montar_timeline_basica(db: Session, id_paciente: int, id_tenant: int) -> List[dict]:
    """Timeline básica sem triagens e imitanciometrias (para compatibilidade com DB antigo)."""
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
    queixas = repo.buscar_queixas_por_paciente(db, id_paciente, id_tenant)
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
    retornos = repo.buscar_retornos_por_paciente(db, id_paciente, id_tenant)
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
    encaminhamentos = repo.buscar_encaminhamentos_por_paciente(db, id_paciente, id_tenant)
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
    planos = repo.buscar_planos_por_paciente(db, id_paciente, id_tenant)
    for p in planos:
        timeline.append({
            "tipo": "PLANO",
            "id_referencia": p.id_plano,
            "dt_evento": p.dt_plano,
            "ds_resumo": f"Plano: {p.ds_plano[:100]} ({p.ds_status})",
            "ds_detalhes": p.ds_plano,
            "id_usuario": p.id_usuario,
        })

    # Ordenar por data desc (None vai para o final)
    timeline.sort(key=lambda x: (x["dt_evento"] is not None, x["dt_evento"] or ""), reverse=True)
    return timeline


# ── Comparação Longitudinal ─────────────────────────────────────────────────────

@router.get("/{id_paciente}/comparacao", response_model=ComparacaoResponse)
def comparar_itens(
    id_paciente: int,
    id_exames: Optional[List[int]] = Query(None, description="IDs dos exames a comparar"),
    id_triagens: Optional[List[int]] = Query(None, description="IDs das triagens a comparar"),
    id_imitanciometrias: Optional[List[int]] = Query(None, description="IDs das imitanciometrias a comparar"),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")

    # Coletar todos os IDs
    todos_ids = (id_exames or []) + (id_triagens or []) + (id_imitanciometrias or [])
    if len(todos_ids) < 2:
        raise HTTPException(status_code=400, detail="Informe pelo menos 2 itens para comparação.")
    if len(todos_ids) > 10:
        raise HTTPException(status_code=400, detail="Máximo de 10 itens para comparação.")

    items = []
    avisos = []

    # Buscar exames
    if id_exames:
        from app.db.repositories.exame import get_exame_por_id
        for id_exame in id_exames:
            exame = get_exame_por_id(db, id_exame)
            if not exame:
                raise HTTPException(status_code=404, detail=f"Exame {id_exame} não encontrado.")
            if exame.id_paciente != id_paciente:
                raise HTTPException(status_code=400, detail=f"Exame {id_exame} não pertence a este paciente.")
            if exame.id_tenant != current_tenant.id_tenant:
                raise HTTPException(status_code=403, detail=f"Exame {id_exame} não pertence a este tenant.")
            items.append({
                "id_referencia": exame.id_exame,
                "tipo": "EXAME",
                "dt_evento": exame.dt_exame,
                "ds_tipo": exame.ds_tipo,
                "ds_status": exame.ds_status,
                "ds_resumo": f"Exame: {exame.ds_tipo} - {exame.ds_status}",
                "id_exame": exame.id_exame,
                "id_paciente": exame.id_paciente,
                "nm_paciente": paciente.nm_paciente,
                "id_usuario": exame.id_usuario,
                "resultado_audio": exame.resultado_audio,
            })

    # Buscar triagens
    if id_triagens:
        from app.db.models import TriagemAuditiva
        for id_triagem in id_triagens:
            triagem = db.query(TriagemAuditiva).filter(TriagemAuditiva.id_triagem == id_triagem).first()
            if not triagem:
                raise HTTPException(status_code=404, detail=f"Triagem {id_triagem} não encontrada.")
            if triagem.id_paciente != id_paciente:
                raise HTTPException(status_code=400, detail=f"Triagem {id_triagem} não pertence a este paciente.")
            if triagem.id_tenant != current_tenant.id_tenant:
                raise HTTPException(status_code=403, detail=f"Triagem {id_triagem} não pertence a este tenant.")
            items.append({
                "id_referencia": triagem.id_triagem,
                "tipo": "TRIAGEM",
                "dt_evento": triagem.dt_triagem,
                "ds_tipo": triagem.ds_tipo.value if hasattr(triagem.ds_tipo, 'value') else str(triagem.ds_tipo),
                "ds_status": triagem.ds_status.value if hasattr(triagem.ds_status, 'value') else str(triagem.ds_status),
                "ds_resumo": f"Triagem: {triagem.ds_tipo.value if hasattr(triagem.ds_tipo, 'value') else str(triagem.ds_tipo)} - {triagem.ds_resultado_global or triagem.ds_status.value if hasattr(triagem.ds_status, 'value') else str(triagem.ds_status)}",
                "id_triagem": triagem.id_triagem,
                "id_paciente": triagem.id_paciente,
                "nm_paciente": paciente.nm_paciente,
                "id_usuario": triagem.id_usuario,
                "ds_tipo_triagem": triagem.ds_tipo.value if hasattr(triagem.ds_tipo, 'value') else str(triagem.ds_tipo),
                "ds_resultado_global": triagem.ds_resultado_global,
                "resultado_json": triagem.resultado_json,
            })

    # Buscar imitanciometrias
    if id_imitanciometrias:
        from app.db.models import Imitanciometria
        for id_imit in id_imitanciometrias:
            imit = db.query(Imitanciometria).filter(Imitanciometria.id_imitanciometria == id_imit).first()
            if not imit:
                raise HTTPException(status_code=404, detail=f"Imitanciometria {id_imit} não encontrada.")
            if imit.id_paciente != id_paciente:
                raise HTTPException(status_code=400, detail=f"Imitanciometria {id_imit} não pertence a este paciente.")
            if imit.id_tenant != current_tenant.id_tenant:
                raise HTTPException(status_code=403, detail=f"Imitanciometria {id_imit} não pertence a este tenant.")
            items.append({
                "id_referencia": imit.id_imitanciometria,
                "tipo": "IMITANCIOMETRIA",
                "dt_evento": imit.dt_imitanciometria,
                "ds_tipo": imit.ds_tipo.value if hasattr(imit.ds_tipo, 'value') else str(imit.ds_tipo),
                "ds_status": imit.ds_status,
                "ds_resumo": f"Imitanciometria: {imit.ds_tipo.value if hasattr(imit.ds_tipo, 'value') else str(imit.ds_tipo)} - {imit.ds_status}",
                "id_imitanciometria": imit.id_imitanciometria,
                "id_paciente": imit.id_paciente,
                "nm_paciente": paciente.nm_paciente,
                "id_usuario": imit.id_usuario,
                "ds_tipo_imitanciometria": imit.ds_tipo.value if hasattr(imit.ds_tipo, 'value') else str(imit.ds_tipo),
                "resultado_json": None,
            })

    # Ordenar por data
    items.sort(key=lambda x: x["dt_evento"])

    # Verificar compatibilidade
    avisos.extend(_verificar_compatibilidade_itens(items))

    return {"items": items, "avisos": avisos}


def _verificar_compatibilidade_itens(items: List[dict]) -> List[str]:
    avisos = []
    if len(items) < 2:
        return avisos

    # Verificar se são do mesmo tipo
    tipos = set(item["ds_tipo"] for item in items)
    if len(tipos) > 1:
        avisos.append(f"Itens de tipos diferentes: {', '.join(tipos)}. Comparação pode não ser direta.")

    # Verificar se têm resultados
    sem_resultado = []
    for item in items:
        if item["tipo"] == "EXAME" and not item.get("resultado_audio"):
            sem_resultado.append(item["id_referencia"])
        elif item["tipo"] == "TRIAGEM" and not item.get("resultado_json"):
            sem_resultado.append(item["id_referencia"])
    if sem_resultado:
        avisos.append(f"Itens sem resultado detalhado: {', '.join(map(str, sem_resultado))}")

    return avisos


# ── Exportação de Histórico ───────────────────────────────────────────────────

@router.get("/{id_paciente}/historico", response_model=HistoricoPacienteResponse)
def exportar_historico(
    id_paciente: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")

    timeline_items = []
    try:
        timeline_items = repo.montar_timeline_completa(db, id_paciente, current_tenant.id_tenant)
    except Exception as e:
        logger.warning("Erro ao montar timeline completa: %s", e)
        try:
            timeline_items = _montar_timeline_basica(db, id_paciente, current_tenant.id_tenant)
        except Exception as e2:
            logger.warning("Erro ao montar timeline basica: %s", e2)
            timeline_items = []

    # Enriquecer com nome do usuário
    from app.db.repositories.user import get_by_id
    items = []
    for item in timeline_items:
        usuario = None
        try:
            uid = item.get("id_usuario")
            if uid is not None:
                usuario = get_by_id(db, uid)
        except Exception:
            usuario = None
        items.append({
            "tipo": item["tipo"],
            "id_referencia": item["id_referencia"],
            "dt_evento": item["dt_evento"],
            "ds_resumo": item["ds_resumo"],
            "ds_detalhes": item["ds_detalhes"],
            "id_usuario": item.get("id_usuario"),
            "nm_usuario": usuario.nm_usuario if usuario else None,
        })

    return {
        "paciente": paciente,
        "items": items,
        "dt_geracao": datetime.utcnow(),
        "total_itens": len(items),
    }


# ── Queixas ────────────────────────────────────────────────────────────────────

@router.post("/{id_paciente}/queixas", response_model=QueixaResponse, status_code=status.HTTP_201_CREATED)
def criar_queixa(
    id_paciente: int,
    payload: QueixaCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")

    queixa = repo.criar_queixa(db, id_paciente, current_user.id_usuario, current_tenant.id_tenant, payload.ds_queixa)
    return queixa


@router.get("/{id_paciente}/queixas", response_model=List[QueixaResponse])
def listar_queixas(
    id_paciente: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")
    return repo.buscar_queixas_por_paciente(db, id_paciente, current_tenant.id_tenant)


@router.put("/queixas/{id_queixa}", response_model=QueixaResponse)
def atualizar_queixa(
    id_queixa: int,
    payload: QueixaCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    queixa = repo.get_queixa_por_id(db, id_queixa)
    if not queixa:
        raise HTTPException(status_code=404, detail="Queixa não encontrada.")
    if queixa.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Queixa não pertence a este tenant.")
    return repo.atualizar_queixa(db, queixa, payload.ds_queixa, current_user.id_usuario)


@router.delete("/queixas/{id_queixa}", status_code=status.HTTP_204_NO_CONTENT)
def arquivar_queixa(
    id_queixa: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    queixa = repo.get_queixa_por_id(db, id_queixa)
    if not queixa:
        raise HTTPException(status_code=404, detail="Queixa não encontrada.")
    if queixa.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Queixa não pertence a este tenant.")
    repo.arquivar_queixa(db, queixa)


# ── Retornos ──────────────────────────────────────────────────────────────────

@router.post("/{id_paciente}/retornos", response_model=RetornoResponse, status_code=status.HTTP_201_CREATED)
def criar_retorno(
    id_paciente: int,
    payload: RetornoCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")

    retorno = repo.criar_retorno(db, id_paciente, current_user.id_usuario, current_tenant.id_tenant, payload.ds_retorno, payload.id_exame_origem)
    return retorno


@router.get("/{id_paciente}/retornos", response_model=List[RetornoResponse])
def listar_retornos(
    id_paciente: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")
    return repo.buscar_retornos_por_paciente(db, id_paciente, current_tenant.id_tenant)


@router.put("/retornos/{id_retorno}", response_model=RetornoResponse)
def atualizar_retorno(
    id_retorno: int,
    payload: RetornoCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    retorno = repo.get_retorno_por_id(db, id_retorno)
    if not retorno:
        raise HTTPException(status_code=404, detail="Retorno não encontrado.")
    if retorno.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Retorno não pertence a este tenant.")
    return repo.atualizar_retorno(db, retorno, payload.ds_retorno, current_user.id_usuario)


@router.delete("/retornos/{id_retorno}", status_code=status.HTTP_204_NO_CONTENT)
def arquivar_retorno(
    id_retorno: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    retorno = repo.get_retorno_por_id(db, id_retorno)
    if not retorno:
        raise HTTPException(status_code=404, detail="Retorno não encontrado.")
    if retorno.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Retorno não pertence a este tenant.")
    repo.arquivar_retorno(db, retorno)


# ── Encaminhamentos ───────────────────────────────────────────────────────────

@router.post("/{id_paciente}/encaminhamentos", response_model=EncaminhamentoResponse, status_code=status.HTTP_201_CREATED)
def criar_encaminhamento(
    id_paciente: int,
    payload: EncaminhamentoCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")

    encaminhamento = repo.criar_encaminhamento(
        db, id_paciente, current_user.id_usuario, current_tenant.id_tenant,
        payload.ds_destino, payload.ds_motivo,
        payload.ds_prioridade.value if payload.ds_prioridade else "NORMAL",
        payload.ds_tipo_origem.value if payload.ds_tipo_origem else None,
        payload.id_origem
    )
    return encaminhamento


@router.get("/{id_paciente}/encaminhamentos", response_model=List[EncaminhamentoResponse])
def listar_encaminhamentos(
    id_paciente: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")
    return repo.buscar_encaminhamentos_por_paciente(db, id_paciente, current_tenant.id_tenant)


@router.put("/encaminhamentos/{id_encaminhamento}", response_model=EncaminhamentoResponse)
def atualizar_encaminhamento(
    id_encaminhamento: int,
    payload: EncaminhamentoUpdate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    encaminhamento = repo.get_encaminhamento_por_id(db, id_encaminhamento)
    if not encaminhamento:
        raise HTTPException(status_code=404, detail="Encaminhamento não encontrado.")
    if encaminhamento.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Encaminhamento não pertence a este tenant.")
    return repo.atualizar_encaminhamento(
        db, encaminhamento,
        payload.ds_destino,
        payload.ds_motivo,
        payload.ds_status.value if payload.ds_status else None,
        payload.ds_prioridade.value if payload.ds_prioridade else None,
        payload.ds_tipo_origem.value if payload.ds_tipo_origem else None,
        payload.id_origem,
        current_user.id_usuario
    )


@router.delete("/encaminhamentos/{id_encaminhamento}", status_code=status.HTTP_204_NO_CONTENT)
def arquivar_encaminhamento(
    id_encaminhamento: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    encaminhamento = repo.get_encaminhamento_por_id(db, id_encaminhamento)
    if not encaminhamento:
        raise HTTPException(status_code=404, detail="Encaminhamento não encontrado.")
    if encaminhamento.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Encaminhamento não pertence a este tenant.")
    repo.arquivar_encaminhamento(db, encaminhamento)


@router.get("/encaminhamentos/{id_encaminhamento}/historico", response_model=List[HistoricoEncaminhamentoResponse])
def obter_historico_encaminhamento(
    id_encaminhamento: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    """Obtém o histórico de mudanças de status de um encaminhamento."""
    encaminhamento = repo.get_encaminhamento_por_id(db, id_encaminhamento)
    if not encaminhamento:
        raise HTTPException(status_code=404, detail="Encaminhamento não encontrado.")
    if encaminhamento.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Encaminhamento não pertence a este tenant.")
    
    from app.db.models import HistoricoEncaminhamento
    historico = db.query(HistoricoEncaminhamento).filter(
        HistoricoEncaminhamento.id_encaminhamento == id_encaminhamento,
        HistoricoEncaminhamento.id_tenant == current_tenant.id_tenant,
    ).order_by(HistoricoEncaminhamento.dt_mudanca.desc()).all()
    
    return historico


# ── Planos de Acompanhamento ──────────────────────────────────────────────────

@router.post("/{id_paciente}/planos", response_model=PlanoAcompanhamentoResponse, status_code=status.HTTP_201_CREATED)
def criar_plano(
    id_paciente: int,
    payload: PlanoAcompanhamentoCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")

    plano = repo.criar_plano(db, id_paciente, current_user.id_usuario, current_tenant.id_tenant, payload.ds_plano, payload.dt_proximo_retorno)
    return plano


@router.get("/{id_paciente}/planos", response_model=List[PlanoAcompanhamentoResponse])
def listar_planos(
    id_paciente: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")
    return repo.buscar_planos_por_paciente(db, id_paciente, current_tenant.id_tenant)


@router.put("/planos/{id_plano}", response_model=PlanoAcompanhamentoResponse)
def atualizar_plano(
    id_plano: int,
    payload: PlanoAcompanhamentoUpdate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    plano = repo.get_plano_por_id(db, id_plano)
    if not plano:
        raise HTTPException(status_code=404, detail="Plano não encontrado.")
    if plano.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Plano não pertence a este tenant.")
    return repo.atualizar_plano(db, plano, payload.ds_plano, payload.ds_status.value if payload.ds_status else None, payload.dt_proximo_retorno)


@router.delete("/planos/{id_plano}", status_code=status.HTTP_204_NO_CONTENT)
def arquivar_plano(
    id_plano: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    plano = repo.get_plano_por_id(db, id_plano)
    if not plano:
        raise HTTPException(status_code=404, detail="Plano não encontrado.")
    if plano.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Plano não pertence a este tenant.")
    repo.arquivar_plano(db, plano)