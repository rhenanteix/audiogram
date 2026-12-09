"""API routes para Fase 3 — Reabilitação Auditiva e Aparelhos."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user, get_current_tenant, require_escrita
from app.db.models import User, Tenant, Paciente, DispositivoAuditivo
from app.schemas.dispositivos import (
    DispositivoCreate, DispositivoUpdate, DispositivoStatusUpdate, DispositivoResponse,
    HistoricoStatusDispositivoResponse,
    AdaptacaoCreate, AdaptacaoUpdate, AdaptacaoResponse,
    AjusteCreate, AjusteUpdate, AjusteResponse,
    DevolucaoCreate, DevolucaoUpdate, DevolucaoResponse,
    AcompanhamentoSubjetivoCreate, AcompanhamentoSubjetivoUpdate, AcompanhamentoSubjetivoResponse,
    QuestionarioCreate, QuestionarioUpdate, QuestionarioResponse,
    AplicacaoQuestionarioCreate, AplicacaoQuestionarioUpdate, AplicacaoQuestionarioResponse,
    RespostaQuestionarioCreate, RespostaQuestionarioResponse,
    RevisaoCreate, RevisaoUpdate, RevisaoResponse,
)
from app.db.repositories.dispositivos import (
    DispositivoRepository, AdaptacaoRepository, AjusteRepository,
    DevolucaoRepository, AcompanhamentoSubjetivoRepository,
    QuestionarioRepository, AplicacaoQuestionarioRepository,
    RespostaQuestionarioRepository, RevisaoRepository,
)
from app.ee.audit import record_audit, ACAO_CREATE, ACAO_UPDATE
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/dispositivos", tags=["Dispositivos Auditivos (Fase 3)"])


# ── Helpers de validação ──────────────────────────────────────────────────────

def _valida_paciente_no_tenant(db: Session, id_tenant: int, id_paciente: int) -> Paciente:
    paciente = db.query(Paciente).filter(
        Paciente.id_tenant == id_tenant,
        Paciente.id_paciente == id_paciente,
    ).first()
    if not paciente:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Paciente não encontrado neste tenant.",
        )
    return paciente


# ── Dispositivos ──────────────────────────────────────────────────────────────

@router.post("", response_model=DispositivoResponse, status_code=status.HTTP_201_CREATED)
def criar_dispositivo(
    data: DispositivoCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    try:
        repo = DispositivoRepository(db)
        dispositivo = repo.create(
            id_tenant=current_tenant.id_tenant,
            id_paciente=id_paciente,
            id_usuario=current_user.id_usuario,
            data=data,
        )
        db.commit()
        db.refresh(dispositivo)

        record_audit(db, ACAO_CREATE, id_tenant=current_tenant.id_tenant,
                     id_usuario=current_user.id_usuario,
                     detalhes={"paciente_id": id_paciente, "dispositivo_id": dispositivo.id_dispositivo})

        return dispositivo
    except Exception as exc:
        db.rollback()
        logger.error("Erro ao criar dispositivo: %s", exc, exc_info=True)
        # Extrair apenas a mensagem do PostgreSQL, sem o stack trace do SQLAlchemy
        msg = str(exc)
        orig = getattr(exc, 'orig', None)
        if orig is not None:
            # psycopg2 expõe a mensagem na mensagem da propria excecao original
            orig_str = str(orig)
            if orig_str and orig_str != msg:
                msg = orig_str
            diag = getattr(orig, 'diag', None)
            if diag is not None:
                msg_primary = getattr(diag, 'message_primary', None) or getattr(diag, 'message', None)
                if msg_primary:
                    msg = str(msg_primary)
        raise HTTPException(status_code=500, detail=f"Erro ao criar dispositivo: {msg}")


@router.get("/paciente/{id_paciente}", response_model=List[DispositivoResponse])
def listar_dispositivos_paciente(
    id_paciente: int,
    fl_ativo: int = Query(1),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    repo = DispositivoRepository(db)
    return repo.list_by_paciente(current_tenant.id_tenant, id_paciente, fl_ativo)


@router.get("/questionarios", response_model=List[QuestionarioResponse])
def listar_questionarios(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = QuestionarioRepository(db)
    return repo.list(current_tenant.id_tenant)


@router.get("/{id_dispositivo}", response_model=DispositivoResponse)
def obter_dispositivo(
    id_dispositivo: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = DispositivoRepository(db)
    dispositivo = repo.get_by_id(current_tenant.id_tenant, id_dispositivo)
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo não encontrado.")
    return dispositivo


@router.patch("/{id_dispositivo}", response_model=DispositivoResponse)
def atualizar_dispositivo(
    id_dispositivo: int,
    data: DispositivoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = DispositivoRepository(db)
    dispositivo = repo.get_by_id(current_tenant.id_tenant, id_dispositivo)
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo não encontrado.")
    dispositivo = repo.update(dispositivo, data)
    db.commit()

    record_audit(db, ACAO_UPDATE, id_tenant=current_tenant.id_tenant,
                 id_usuario=current_user.id_usuario,
                 detalhes={"dispositivo_id": id_dispositivo})

    return dispositivo


@router.patch("/{id_dispositivo}/status", response_model=DispositivoResponse)
def altera_status_dispositivo(
    id_dispositivo: int,
    data: DispositivoStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = DispositivoRepository(db)
    dispositivo = repo.get_by_id(current_tenant.id_tenant, id_dispositivo)
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo não encontrado.")
    dispositivo = repo.altera_status(
        dispositivo, data.ds_status, current_user.id_usuario,
        current_tenant.id_tenant, data.ds_observacao,
    )
    db.commit()

    record_audit(db, ACAO_UPDATE, id_tenant=current_tenant.id_tenant,
                 id_usuario=current_user.id_usuario,
                 detalhes={"dispositivo_id": id_dispositivo, "status_novo": data.ds_status.value})

    return dispositivo


@router.get("/{id_dispositivo}/historico", response_model=List[HistoricoStatusDispositivoResponse])
def historico_status_dispositivo(
    id_dispositivo: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    dispositivo = db.query(DispositivoAuditivo).filter(
        DispositivoAuditivo.id_tenant == current_tenant.id_tenant,
        DispositivoAuditivo.id_dispositivo == id_dispositivo,
    ).first()
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo não encontrado.")
    from app.db.models import HistoricoStatusDispositivo
    historico = db.query(HistoricoStatusDispositivo).filter(
        HistoricoStatusDispositivo.id_dispositivo == id_dispositivo,
    ).order_by(HistoricoStatusDispositivo.dt_mudanca.asc()).all()
    return historico


@router.delete("/{id_dispositivo}", status_code=status.HTTP_204_NO_CONTENT)
def arquivar_dispositivo(
    id_dispositivo: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = DispositivoRepository(db)
    dispositivo = repo.get_by_id(current_tenant.id_tenant, id_dispositivo)
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo não encontrado.")
    repo.delete(dispositivo)
    db.commit()


# ── Adaptações ────────────────────────────────────────────────────────────────

@router.post("/adaptacoes", response_model=AdaptacaoResponse, status_code=status.HTTP_201_CREATED)
def criar_adaptacao(
    data: AdaptacaoCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)

    # Valida que o dispositivo pertence ao paciente
    dispositivo = db.query(DispositivoAuditivo).filter(
        DispositivoAuditivo.id_tenant == current_tenant.id_tenant,
        DispositivoAuditivo.id_dispositivo == data.id_dispositivo,
        DispositivoAuditivo.id_paciente == id_paciente,
    ).first()
    if not dispositivo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dispositivo não encontrado ou não pertence a este paciente.",
        )

    repo = AdaptacaoRepository(db)
    adaptacao = repo.create(
        id_tenant=current_tenant.id_tenant,
        id_paciente=id_paciente,
        id_dispositivo=data.id_dispositivo,
        id_usuario=current_user.id_usuario,
        data=data,
    )
    db.commit()
    db.refresh(adaptacao)

    record_audit(db, ACAO_CREATE, id_tenant=current_tenant.id_tenant,
                 id_usuario=current_user.id_usuario,
                 detalhes={"paciente_id": id_paciente, "dispositivo_id": data.id_dispositivo,
                           "adaptacao_id": adaptacao.id_adaptacao})

    return adaptacao


@router.get("/adaptacoes/paciente/{id_paciente}", response_model=List[AdaptacaoResponse])
def listar_adaptacoes_paciente(
    id_paciente: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    repo = AdaptacaoRepository(db)
    return repo.list_by_paciente(current_tenant.id_tenant, id_paciente)


@router.get("/adaptacoes/{id_adaptacao}", response_model=AdaptacaoResponse)
def obter_adaptacao(
    id_adaptacao: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = AdaptacaoRepository(db)
    adaptacao = repo.get_by_id(current_tenant.id_tenant, id_adaptacao)
    if not adaptacao:
        raise HTTPException(status_code=404, detail="Adaptação não encontrada.")
    return adaptacao


@router.patch("/adaptacoes/{id_adaptacao}", response_model=AdaptacaoResponse)
def atualizar_adaptacao(
    id_adaptacao: int,
    data: AdaptacaoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = AdaptacaoRepository(db)
    adaptacao = repo.get_by_id(current_tenant.id_tenant, id_adaptacao)
    if not adaptacao:
        raise HTTPException(status_code=404, detail="Adaptação não encontrada.")
    adaptacao = repo.update(adaptacao, data)
    db.commit()
    return adaptacao


# ── Ajustes ───────────────────────────────────────────────────────────────────

@router.post("/ajustes", response_model=AjusteResponse, status_code=status.HTTP_201_CREATED)
def criar_ajuste(
    data: AjusteCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)

    dispositivo = db.query(DispositivoAuditivo).filter(
        DispositivoAuditivo.id_tenant == current_tenant.id_tenant,
        DispositivoAuditivo.id_dispositivo == data.id_dispositivo,
        DispositivoAuditivo.id_paciente == id_paciente,
    ).first()
    if not dispositivo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dispositivo não encontrado ou não pertence a este paciente.",
        )

    repo = AjusteRepository(db)
    ajuste = repo.create(
        id_tenant=current_tenant.id_tenant,
        id_paciente=id_paciente,
        id_dispositivo=data.id_dispositivo,
        id_usuario=current_user.id_usuario,
        data=data,
    )
    db.commit()

    record_audit(db, ACAO_CREATE, id_tenant=current_tenant.id_tenant,
                 id_usuario=current_user.id_usuario,
                 detalhes={"paciente_id": id_paciente, "dispositivo_id": data.id_dispositivo,
                           "ajuste_id": ajuste.id_ajuste})

    return ajuste


@router.get("/ajustes/dispositivo/{id_dispositivo}", response_model=List[AjusteResponse])
def listar_ajustes_dispositivo(
    id_dispositivo: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    dispositivo = db.query(DispositivoAuditivo).filter(
        DispositivoAuditivo.id_tenant == current_tenant.id_tenant,
        DispositivoAuditivo.id_dispositivo == id_dispositivo,
    ).first()
    if not dispositivo:
        raise HTTPException(status_code=404, detail="Dispositivo não encontrado.")
    repo = AjusteRepository(db)
    return repo.list_by_dispositivo(current_tenant.id_tenant, id_dispositivo)


# ── Devoluções ────────────────────────────────────────────────────────────────

@router.post("/devolucoes", response_model=DevolucaoResponse, status_code=status.HTTP_201_CREATED)
def criar_devolucao(
    data: DevolucaoCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)

    dispositivo = db.query(DispositivoAuditivo).filter(
        DispositivoAuditivo.id_tenant == current_tenant.id_tenant,
        DispositivoAuditivo.id_dispositivo == data.id_dispositivo,
        DispositivoAuditivo.id_paciente == id_paciente,
    ).first()
    if not dispositivo:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dispositivo não encontrado ou não pertence a este paciente.",
        )

    repo = DevolucaoRepository(db)
    devolucao = repo.create(
        id_tenant=current_tenant.id_tenant,
        id_paciente=id_paciente,
        id_dispositivo=data.id_dispositivo,
        id_usuario=current_user.id_usuario,
        data=data,
    )
    db.commit()

    record_audit(db, ACAO_CREATE, id_tenant=current_tenant.id_tenant,
                 id_usuario=current_user.id_usuario,
                 detalhes={"paciente_id": id_paciente, "dispositivo_id": data.id_dispositivo,
                           "devolucao_id": devolucao.id_devolucao})

    return devolucao


# ── Acompanhamentos Subjetivos ────────────────────────────────────────────────

@router.post("/acompanhamentos", response_model=AcompanhamentoSubjetivoResponse, status_code=status.HTTP_201_CREATED)
def criar_acompanhamento(
    data: AcompanhamentoSubjetivoCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    repo = AcompanhamentoSubjetivoRepository(db)
    acompanhamento = repo.create(
        id_tenant=current_tenant.id_tenant,
        id_paciente=id_paciente,
        id_usuario=current_user.id_usuario,
        data=data,
    )
    db.commit()
    return acompanhamento


@router.get("/acompanhamentos/paciente/{id_paciente}", response_model=List[AcompanhamentoSubjetivoResponse])
def listar_acompanhamentos_paciente(
    id_paciente: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    repo = AcompanhamentoSubjetivoRepository(db)
    return repo.list_by_paciente(current_tenant.id_tenant, id_paciente)


# ── Questionários ─────────────────────────────────────────────────────────────

@router.post("/questionarios", response_model=QuestionarioResponse, status_code=status.HTTP_201_CREATED)
def criar_questionario(
    data: QuestionarioCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = QuestionarioRepository(db)
    questionario = repo.create(
        id_tenant=current_tenant.id_tenant,
        id_usuario=current_user.id_usuario,
        data=data,
    )
    db.commit()
    return questionario
@router.post("/aplicacoes-questionario", response_model=AplicacaoQuestionarioResponse, status_code=status.HTTP_201_CREATED)
def criar_aplicacao_questionario(
    data: AplicacaoQuestionarioCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    repo = AplicacaoQuestionarioRepository(db)
    aplicacao = repo.create(
        id_tenant=current_tenant.id_tenant,
        id_paciente=id_paciente,
        id_usuario=current_user.id_usuario,
        data=data,
    )
    db.commit()
    return aplicacao


@router.post("/respostas-questionario", status_code=status.HTTP_201_CREATED)
def criar_respostas_questionario(
    respostas: List[RespostaQuestionarioCreate],
    id_aplicacao: int = Query(..., description="ID da aplicação do questionário"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = RespostaQuestionarioRepository(db)
    repo.create_multi(id_aplicacao, current_tenant.id_tenant, respostas)
    db.commit()
    return {"message": "Respostas registradas."}


@router.get("/aplicacoes-questionario/paciente/{id_paciente}", response_model=List[AplicacaoQuestionarioResponse])
def listar_aplicacoes_questionario_paciente(
    id_paciente: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    repo = AplicacaoQuestionarioRepository(db)
    return repo.list_by_paciente(current_tenant.id_tenant, id_paciente)


@router.get("/respostas-questionario/{id_aplicacao}", response_model=List[RespostaQuestionarioResponse])
def listar_respostas_questionario(
    id_aplicacao: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = RespostaQuestionarioRepository(db)
    return repo.list_by_aplicacao(current_tenant.id_tenant, id_aplicacao)


# ── Revisões ──────────────────────────────────────────────────────────────────

@router.post("/revisoes", response_model=RevisaoResponse, status_code=status.HTTP_201_CREATED)
def criar_revisao(
    data: RevisaoCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    repo = RevisaoRepository(db)
    revisao = repo.create(
        id_tenant=current_tenant.id_tenant,
        id_paciente=id_paciente,
        id_usuario=current_user.id_usuario,
        data=data,
    )
    db.commit()
    return revisao


@router.get("/revisoes/paciente/{id_paciente}", response_model=List[RevisaoResponse])
def listar_revisoes_paciente(
    id_paciente: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    _valida_paciente_no_tenant(db, current_tenant.id_tenant, id_paciente)
    repo = RevisaoRepository(db)
    return repo.list_by_paciente(current_tenant.id_tenant, id_paciente)


@router.patch("/revisoes/{id_revisao}", response_model=RevisaoResponse)
def atualizar_revisao(
    id_revisao: int,
    data: RevisaoUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    repo = RevisaoRepository(db)
    revisao = repo.get_by_id(current_tenant.id_tenant, id_revisao)
    if not revisao:
        raise HTTPException(status_code=404, detail="Revisão não encontrada.")
    revisao = repo.update(revisao, data)
    db.commit()
    return revisao
