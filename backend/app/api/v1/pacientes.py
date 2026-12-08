# app/api/v1/pacientes.py
from fastapi import APIRouter, Depends, HTTPException, Query, status, Request
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional, List
import io

from app.dependencies import get_db, get_current_user, require_escrita, get_current_tenant
from app.db.models import User, Tenant, Paciente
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
    PlanoAcompanhamentoCreate,
    PlanoAcompanhamentoUpdate,
    PlanoAcompanhamentoResponse,
    TimelineEventoResponse,
    TimelineCompletaResponse,
    ComparacaoExamesResponse,
    HistoricoPacienteResponse,
    ExameComparacao,
)
from app.pdf.audiometria import gerar_pdf_audiometria
from app.core.licensing import has_feature
from app.ee.audit import record_audit, client_ip, ACAO_CREATE, ACAO_UPDATE, ACAO_EXPORT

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
    # Verificar duplicidade por documento
    if payload.ds_documento:
        existente = repo.get_paciente_por_documento(db, current_tenant.id_tenant, payload.ds_documento)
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

    paciente = repo.criar_paciente(db, payload.model_dump(), current_user.id_usuario, current_tenant.id_tenant)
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
    tipos: Optional[List[str]] = Query(None, description="Filtrar por tipos: EXAME,QUEIXA,RETORNO,ENCAMINHAMENTO,PLANO"),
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

    # Montar timeline composta (exames, laudos, queixas, retornos, encaminhamentos, planos)
    timeline_items = repo.montar_timeline_completa(db, id_paciente, current_tenant.id_tenant)

    # Filtrar por tipos se especificado
    if tipos:
        timeline_items = [item for item in timeline_items if item["tipo"] in tipos]

    # Paginação
    total = len(timeline_items)
    items = timeline_items[skip:skip + limit]

    return {"items": items}


# ── Comparação de Exames ──────────────────────────────────────────────────────

@router.get("/{id_paciente}/comparacao", response_model=ComparacaoExamesResponse)
def comparar_exames(
    id_paciente: int,
    id_exames: List[int] = Query(..., description="IDs dos exames a comparar (mínimo 2, máximo 5)"),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    paciente = repo.get_paciente_por_id(db, id_paciente)
    if not paciente:
        raise HTTPException(status_code=404, detail="Paciente não encontrado.")
    if paciente.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Paciente não pertence a este tenant.")

    if len(id_exames) < 2:
        raise HTTPException(status_code=400, detail="Informe pelo menos 2 exames para comparação.")
    if len(id_exames) > 5:
        raise HTTPException(status_code=400, detail="Máximo de 5 exames para comparação.")

    exames = []
    for id_exame in id_exames:
        from app.db.repositories.exame import get_exame_por_id
        exame = get_exame_por_id(db, id_exame)
        if not exame:
            raise HTTPException(status_code=404, detail=f"Exame {id_exame} não encontrado.")
        if exame.id_paciente != id_paciente:
            raise HTTPException(status_code=400, detail=f"Exame {id_exame} não pertence a este paciente.")
        if exame.id_tenant != current_tenant.id_tenant:
            raise HTTPException(status_code=403, detail=f"Exame {id_exame} não pertence a este tenant.")
        exames.append(exame)

    # Verificar compatibilidade para comparação
    avisos = _verificar_compatibilidade_exames(exames)

    return {"exames": exames, "avisos": avisos}


def _verificar_compatibilidade_exames(exames: List) -> List[str]:
    avisos = []
    if len(exames) < 2:
        return avisos

    # Verificar se são do mesmo tipo
    tipos = set(e.ds_tipo for e in exames)
    if len(tipos) > 1:
        avisos.append(f"Exames de tipos diferentes: {', '.join(tipos)}. Comparação pode não ser direta.")

    # Verificar se têm resultados
    sem_resultado = [e.id_exame for e in exames if not e.resultado_audio]
    if sem_resultado:
        avisos.append(f"Exames sem resultado de áudio: {', '.join(map(str, sem_resultado))}")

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

    timeline_items = repo.montar_timeline_completa(db, id_paciente, current_tenant.id_tenant)

    # Enriquecer com nome do usuário
    from app.db.repositories.user import get_by_id
    items = []
    for item in timeline_items:
        usuario = get_by_id(db, item["id_usuario"])
        items.append({
            "tipo": item["tipo"],
            "id_referencia": item["id_referencia"],
            "dt_evento": item["dt_evento"],
            "ds_resumo": item["ds_resumo"],
            "ds_detalhes": item["ds_detalhes"],
            "id_usuario": item["id_usuario"],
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

    encaminhamento = repo.criar_encaminhamento(db, id_paciente, current_user.id_usuario, current_tenant.id_tenant, payload.ds_destino, payload.ds_motivo)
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
    return repo.atualizar_encaminhamento(db, encaminhamento, payload.ds_destino, payload.ds_motivo, payload.ds_status.value if payload.ds_status else None)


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