"""API routes para Triagem Auditiva."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user, get_current_tenant, require_escrita
from app.db.models import User, Tenant, Exame, Encaminhamento
from app.schemas.triagem import (
    TriagemCreate, TriagemUpdate, TriagemCorrecao, TriagemResponse, TriagemListResponse
)
from app.db.repositories.triagem import TriagemRepository
from app.ee.audit import record_audit
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/triagens", tags=["Triagens Auditivas"])


def _validate_fk_references(db: Session, id_tenant: int, id_exame_relacionado: Optional[int], id_encaminhamento_gerado: Optional[int]) -> None:
    """Valida se as chaves estrangeiras referenciadas existem, evitando erro 500 de FK violation."""
    if id_exame_relacionado is not None:
        exame = db.query(Exame).filter(
            Exame.id_exame == id_exame_relacionado,
            Exame.id_tenant == id_tenant,
        ).first()
        if not exame:
            raise HTTPException(
                status_code=400,
                detail=f"Exame relacionado (id={id_exame_relacionado}) não encontrado para este tenant.",
            )
    if id_encaminhamento_gerado is not None:
        enc = db.query(Encaminhamento).filter(
            Encaminhamento.id_encaminhamento == id_encaminhamento_gerado,
            Encaminhamento.id_tenant == id_tenant,
        ).first()
        if not enc:
            raise HTTPException(
                status_code=400,
                detail=f"Encaminhamento gerado (id={id_encaminhamento_gerado}) não encontrado para este tenant.",
            )


def _handle_db_error(exc: Exception, operacao: str) -> HTTPException:
    logger.error("Erro ao %s triagem: %s", operacao, exc, exc_info=True)
    return HTTPException(status_code=500, detail=f"Erro ao {operacao} triagem: {str(exc)}")


@router.post("", response_model=TriagemResponse, status_code=status.HTTP_201_CREATED)
def criar_triagem(
    data: TriagemCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Cria uma nova triagem auditiva para o paciente."""
    try:
        _validate_fk_references(
            db,
            current_tenant.id_tenant,
            data.id_exame_relacionado,
            data.id_encaminhamento_gerado,
        )
        repo = TriagemRepository(db)
        triagem = repo.create(
            id_tenant=current_tenant.id_tenant,
            id_paciente=id_paciente,
            id_usuario=current_user.id_usuario,
            data=data,
        )
        db.commit()
        db.refresh(triagem)
        
        # Auditoria
        record_audit(db, "CREATE", id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, detalhes=f"Triagem criada (paciente {id_paciente})")
        
        return triagem
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise _handle_db_error(exc, "criar")


@router.get("/paciente/{id_paciente}", response_model=List[TriagemListResponse])
def listar_triagens_paciente(
    id_paciente: int,
    fl_ativo: int = Query(1, description="Filtrar por ativo (1) ou inativo (0)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Lista todas as triagens de um paciente."""
    repo = TriagemRepository(db)
    triagens = repo.list_by_paciente(current_tenant.id_tenant, id_paciente, fl_ativo)
    return triagens


@router.get("/{id_triagem}", response_model=TriagemResponse)
def obter_triagem(
    id_triagem: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Obtém uma triagem por ID."""
    repo = TriagemRepository(db)
    triagem = repo.get_by_id_with_relations(current_tenant.id_tenant, id_triagem)
    if not triagem:
        raise HTTPException(status_code=404, detail="Triagem não encontrada")
    return triagem


@router.patch("/{id_triagem}", response_model=TriagemResponse)
def atualizar_triagem(
    id_triagem: int,
    data: TriagemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Atualiza uma triagem existente."""
    try:
        repo = TriagemRepository(db)
        triagem = repo.get_by_id(current_tenant.id_tenant, id_triagem)
        if not triagem:
            raise HTTPException(status_code=404, detail="Triagem não encontrada")
        
        _validate_fk_references(
            db,
            current_tenant.id_tenant,
            data.id_exame_relacionado,
            data.id_encaminhamento_gerado,
        )
        
        triagem = repo.update(triagem, data)
        db.commit()
        db.refresh(triagem)
        
        record_audit(db, "UPDATE", id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, detalhes=f"Triagem atualizada (paciente {triagem.id_paciente})")
        
        return triagem
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise _handle_db_error(exc, "atualizar")


@router.post("/{id_triagem}/corrigir", response_model=TriagemResponse)
def corrigir_triagem(
    id_triagem: int,
    data: TriagemCorrecao,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Cria uma nova versão da triagem como correção (mantém histórico)."""
    try:
        repo = TriagemRepository(db)
        triagem_original = repo.get_by_id(current_tenant.id_tenant, id_triagem)
        if not triagem_original:
            raise HTTPException(status_code=404, detail="Triagem original não encontrada")
        
        _validate_fk_references(
            db,
            current_tenant.id_tenant,
            data.id_exame_relacionado,
            data.id_encaminhamento_gerado,
        )
        
        triagem = repo.corrigir(triagem_original, current_user.id_usuario, data)
        db.commit()
        db.refresh(triagem)
        
        record_audit(db, "CORRECAO", id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, detalhes=f"Correção de triagem {id_triagem} (paciente {triagem.id_paciente}): {data.ds_motivo_correcao}")
        
        return triagem
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise _handle_db_error(exc, "corrigir")


@router.delete("/{id_triagem}", status_code=status.HTTP_204_NO_CONTENT)
def arquivar_triagem(
    id_triagem: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Arquiva (inativa) uma triagem."""
    try:
        repo = TriagemRepository(db)
        triagem = repo.get_by_id(current_tenant.id_tenant, id_triagem)
        if not triagem:
            raise HTTPException(status_code=404, detail="Triagem não encontrada")
        
        repo.delete(triagem)
        db.commit()
        
        record_audit(db, "DELETE", id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, detalhes=f"Triagem arquivada {id_triagem} (paciente {triagem.id_paciente})")
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise _handle_db_error(exc, "arquivar")