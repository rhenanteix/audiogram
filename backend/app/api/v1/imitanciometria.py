"""API routes para Imitanciometria."""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user, get_current_tenant, require_escrita
from app.db.models import User, Tenant, TriagemAuditiva, Exame
from app.schemas.imitanciometria import (
    ImitanciometriaCreate, ImitanciometriaUpdate, ImitanciometriaCorrecao,
    ImitanciometriaResponse, ImitanciometriaListResponse
)
from app.db.repositories.imitanciometria import ImitanciometriaRepository
from app.ee.audit import record_audit
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/imitanciometrias", tags=["Imitanciometria"])


def _validate_fk_references_imit(db: Session, id_tenant: int, id_triagem_relacionada: Optional[int], id_exame_relacionado: Optional[int]) -> None:
    """Valida se as chaves estrangeiras referenciadas existem, evitando erro 500 de FK violation."""
    if id_triagem_relacionada is not None:
        triagem = db.query(TriagemAuditiva).filter(
            TriagemAuditiva.id_triagem == id_triagem_relacionada,
            TriagemAuditiva.id_tenant == id_tenant,
        ).first()
        if not triagem:
            raise HTTPException(
                status_code=400,
                detail=f"Triagem relacionada (id={id_triagem_relacionada}) não encontrada para este tenant.",
            )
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


def _handle_db_error(exc: Exception, operacao: str) -> HTTPException:
    logger.error("Erro ao %s imitanciometria: %s", operacao, exc, exc_info=True)
    return HTTPException(status_code=500, detail=f"Erro ao {operacao} imitanciometria: {str(exc)}")


@router.post("", response_model=ImitanciometriaResponse, status_code=status.HTTP_201_CREATED)
def criar_imitanciometria(
    data: ImitanciometriaCreate,
    id_paciente: int = Query(..., description="ID do paciente"),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Cria uma nova imitanciometria para o paciente."""
    try:
        _validate_fk_references_imit(
            db,
            current_tenant.id_tenant,
            data.id_triagem_relacionada,
            data.id_exame_relacionado,
        )
        repo = ImitanciometriaRepository(db)
        imit = repo.create(
            id_tenant=current_tenant.id_tenant,
            id_paciente=id_paciente,
            id_usuario=current_user.id_usuario,
            data=data,
        )
        db.commit()
        db.refresh(imit)
        
        # Auditoria
        record_audit(db, "CREATE", id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, detalhes=f"Imitanciometria criada (paciente {id_paciente})")
        
        return imit
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise _handle_db_error(exc, "criar")


@router.get("/paciente/{id_paciente}", response_model=List[ImitanciometriaListResponse])
def listar_imitanciometrias_paciente(
    id_paciente: int,
    fl_ativo: int = Query(1, description="Filtrar por ativo (1) ou inativo (0)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Lista todas as imitanciometrias de um paciente."""
    repo = ImitanciometriaRepository(db)
    imitanciometrias = repo.list_by_paciente(current_tenant.id_tenant, id_paciente, fl_ativo)
    return imitanciometrias


@router.get("/{id_imitanciometria}", response_model=ImitanciometriaResponse)
def obter_imitanciometria(
    id_imitanciometria: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Obtém uma imitanciometria por ID com suas medidas."""
    repo = ImitanciometriaRepository(db)
    imit = repo.get_by_id_with_medidas(current_tenant.id_tenant, id_imitanciometria)
    if not imit:
        raise HTTPException(status_code=404, detail="Imitanciometria não encontrada")
    return imit


@router.patch("/{id_imitanciometria}", response_model=ImitanciometriaResponse)
def atualizar_imitanciometria(
    id_imitanciometria: int,
    data: ImitanciometriaUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Atualiza uma imitanciometria existente."""
    try:
        repo = ImitanciometriaRepository(db)
        imit = repo.get_by_id(current_tenant.id_tenant, id_imitanciometria)
        if not imit:
            raise HTTPException(status_code=404, detail="Imitanciometria não encontrada")
        
        _validate_fk_references_imit(
            db,
            current_tenant.id_tenant,
            data.id_triagem_relacionada,
            data.id_exame_relacionado,
        )
        
        imit = repo.update(imit, data)
        db.commit()
        db.refresh(imit)
        
        record_audit(db, "UPDATE", id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, detalhes=f"Imitanciometria atualizada (paciente {imit.id_paciente})")
        
        return imit
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise _handle_db_error(exc, "atualizar")

@router.post("/{id_imitanciometria}/corrigir", response_model=ImitanciometriaResponse)
def corrigir_imitanciometria(
    id_imitanciometria: int,
    data: ImitanciometriaCorrecao,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Cria uma nova versão da imitanciometria como correção (mantém histórico)."""
    try:
        repo = ImitanciometriaRepository(db)
        imit_original = repo.get_by_id_with_medidas(current_tenant.id_tenant, id_imitanciometria)
        if not imit_original:
            raise HTTPException(status_code=404, detail="Imitanciometria original não encontrada")
        
        _validate_fk_references_imit(
            db,
            current_tenant.id_tenant,
            data.id_triagem_relacionada,
            data.id_exame_relacionado,
        )
        
        imit = repo.corrigir(imit_original, current_user.id_usuario, data)
        db.commit()
        db.refresh(imit)
        
        record_audit(db, "CORRECAO", id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, detalhes=f"Correção de imitanciometria {id_imitanciometria} (paciente {imit.id_paciente}): {data.ds_motivo_correcao}")
        
        return imit
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise _handle_db_error(exc, "corrigir")


@router.delete("/{id_imitanciometria}", status_code=status.HTTP_204_NO_CONTENT)
def arquivar_imitanciometria(
    id_imitanciometria: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
):
    """Arquiva (inativa) uma imitanciometria."""
    try:
        repo = ImitanciometriaRepository(db)
        imit = repo.get_by_id(current_tenant.id_tenant, id_imitanciometria)
        if not imit:
            raise HTTPException(status_code=404, detail="Imitanciometria não encontrada")
        
        repo.delete(imit)
        db.commit()
        
        record_audit(db, "DELETE", id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, detalhes=f"Imitanciometria arquivada {id_imitanciometria} (paciente {imit.id_paciente})")
    except HTTPException:
        raise
    except Exception as exc:
        db.rollback()
        raise _handle_db_error(exc, "arquivar")