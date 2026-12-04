# app/api/v1/prontuarios.py
from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
import io
import json
from datetime import datetime
from typing import Optional

from app.dependencies import get_db, get_current_user, require_escrita, get_current_tenant
from app.db.models import User, Tenant, Exame
from app.db.repositories import prontuario as repo
from app.schemas.prontuario import (
    ProntuarioCreate,
    ProntuarioResponse,
    ProntuarioGerencialResponse,
)
from app.pdf.prontuario import gerar_pdf_prontuario, gerar_pdf_modelo

router = APIRouter(prefix="/prontuarios", tags=["Prontuários Clínicos"])


def _to_response(exame: Exame) -> ProntuarioResponse:
    dados = None
    if exame.ds_dados:
        try:
            dados = json.loads(exame.ds_dados)
        except (ValueError, TypeError):
            dados = None
    return ProntuarioResponse(
        id_exame=exame.id_exame,
        id_tenant=exame.id_tenant,
        id_paciente=exame.id_paciente,
        nm_paciente=exame.nm_paciente,
        dt_nascimento_paciente=exame.dt_nascimento_paciente,
        id_atendimento=exame.id_atendimento,
        id_usuario=exame.id_usuario,
        ds_tipo=exame.ds_tipo,
        ds_status=exame.ds_status,
        ds_queixa_principal=exame.ds_queixa_principal,
        ds_observacoes=exame.ds_observacoes,
        ds_dados=dados,
        dt_exame=exame.dt_exame,
    )


@router.get("/gerencial", response_model=ProntuarioGerencialResponse)
def buscar_gerencial(
    ds_tipo: Optional[str] = Query(None, description="Tipo de prontuário"),
    nm_paciente: Optional[str] = Query(None, description="Nome do paciente (parcial)"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    return repo.buscar_prontuarios_gerencial(
        db, current_tenant.id_tenant, ds_tipo, nm_paciente, skip, limit
    )


@router.get("/modelo/{ds_tipo}")
def gerar_modelo(
    ds_tipo: str,
    current_user: User = Depends(get_current_user),
):
    from app.schemas.prontuario import TIPOS_PRONTUARIO

    if ds_tipo not in TIPOS_PRONTUARIO:
        raise HTTPException(status_code=400, detail=f"Tipo de prontuário inválido: {ds_tipo}")
    pdf_bytes = gerar_pdf_modelo(ds_tipo)
    nm_arquivo = f"modelo_{ds_tipo.lower()}.pdf"
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{nm_arquivo}"'},
    )


@router.post("", response_model=ProntuarioResponse, status_code=status.HTTP_201_CREATED)
def criar(
    payload: ProntuarioCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    exame = repo.criar_prontuario(db, payload, current_user.id_usuario, current_tenant.id_tenant)
    return _to_response(exame)


@router.get("/{id_exame}", response_model=ProntuarioResponse)
def buscar(
    id_exame: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    exame = repo.get_prontuario_por_id(db, id_exame)
    if not exame:
        raise HTTPException(status_code=404, detail="Prontuário não encontrado.")
    if exame.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Prontuário não pertence a este tenant.")
    return _to_response(exame)


@router.put("/{id_exame}", response_model=ProntuarioResponse)
def atualizar(
    id_exame: int,
    payload: ProntuarioCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    exame = repo.get_prontuario_por_id(db, id_exame)
    if not exame:
        raise HTTPException(status_code=404, detail="Prontuário não encontrado.")
    if exame.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Prontuário não pertence a este tenant.")
    if exame.ds_status == "FINALIZADO":
        raise HTTPException(status_code=400, detail="Prontuário finalizado não pode ser alterado.")
    return _to_response(repo.atualizar_prontuario(db, exame, payload))


@router.patch("/{id_exame}/alterar", response_model=ProntuarioResponse)
def alterar_finalizado(
    id_exame: int,
    payload: ProntuarioCreate,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    exame = repo.get_prontuario_por_id(db, id_exame)
    if not exame:
        raise HTTPException(status_code=404, detail="Prontuário não encontrado.")
    if exame.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Prontuário não pertence a este tenant.")
    return _to_response(repo.atualizar_prontuario(db, exame, payload))


@router.post("/{id_exame}/finalizar", response_model=ProntuarioResponse)
def finalizar(
    id_exame: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    exame = repo.get_prontuario_por_id(db, id_exame)
    if not exame:
        raise HTTPException(status_code=404, detail="Prontuário não encontrado.")
    if exame.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Prontuário não pertence a este tenant.")
    if exame.ds_status == "FINALIZADO":
        raise HTTPException(status_code=400, detail="Prontuário já está finalizado.")
    if not (exame.nm_paciente and exame.nm_paciente.strip()):
        raise HTTPException(status_code=400, detail="Nome do paciente é obrigatório.")
    return _to_response(repo.finalizar_prontuario(db, exame))


@router.get("/{id_exame}/ultimo-laudo")
def download_ultimo_laudo(
    id_exame: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    exame = repo.get_prontuario_por_id(db, id_exame)
    if not exame:
        raise HTTPException(status_code=404, detail="Prontuário não encontrado.")
    if exame.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Prontuário não pertence a este tenant.")
    laudos = repo.listar_laudos_por_exame(db, id_exame)
    if not laudos:
        raise HTTPException(status_code=404, detail="Nenhum laudo encontrado.")
    laudo = laudos[0]
    if not laudo.bl_pdf:
        raise HTTPException(status_code=404, detail="PDF não disponível.")
    return StreamingResponse(
        io.BytesIO(laudo.bl_pdf),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{laudo.nm_arquivo}"'},
    )


@router.post("/{id_exame}/laudo")
def gerar_laudo(
    id_exame: int,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    exame = repo.get_prontuario_por_id(db, id_exame)
    if not exame:
        raise HTTPException(status_code=404, detail="Prontuário não encontrado.")
    if exame.id_tenant != current_tenant.id_tenant:
        raise HTTPException(status_code=403, detail="Prontuário não pertence a este tenant.")
    if exame.ds_tipo == "AUDIOMETRIA":
        raise HTTPException(status_code=400, detail="Use o endpoint de audiometria.")
    if not (exame.nm_paciente and exame.nm_paciente.strip()):
        raise HTTPException(status_code=400, detail="Nome do paciente é obrigatório para gerar o PDF.")

    nm_usuario = current_user.nm_usuario
    nr_conselho = current_user.nr_conselho or ""
    ds_especialidade = current_user.ds_especialidade or ""

    pdf_bytes = gerar_pdf_prontuario(exame, nm_usuario, nr_conselho, ds_especialidade)
    nm_arquivo = f"prontuario_{exame.ds_tipo.lower()}_{exame.id_exame}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

    repo.salvar_laudo_prontuario(db, exame.id_exame, current_user.id_usuario, pdf_bytes, nm_arquivo)

    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{nm_arquivo}"'},
    )