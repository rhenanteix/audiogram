# app/api/v1/asos.py
"""ASO digital (SST — Fase 1).

Ciclo igual ao do exame: criar (RASCUNHO) → editar → finalizar → PDF.
Toda rota exige usuário autenticado do tenant; escrita exige perfil
diferente de CONSULTA. A validade é calculada pelo servidor (NR-7,
app/core/prazos_aso.py) — o cliente nunca envia dt_validade.
"""
import io
from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import Optional

from app.dependencies import get_db, get_current_user, require_escrita, get_current_tenant
from app.db.models import User, Tenant
from app.db.repositories import aso as repo
from app.db.repositories import trabalhador as repo_trabalhador
from app.db.repositories import exame as repo_exame
from app.pdf.aso import gerar_pdf_aso
from app.schemas.aso import (
    ASOCreate,
    ASOUpdate,
    ASOResponse,
    ExameVinculadoResponse,
    UltimoASOResponse,
)
from app.ee.audit import record_audit, client_ip, ACAO_CREATE, ACAO_UPDATE, ACAO_FINALIZE, ACAO_EXPORT

router = APIRouter(prefix="/asos", tags=["ASO (SST)"])


def _buscar_aso_ou_404(db: Session, id_aso: int, id_tenant: int):
    aso = repo.get_by_id(db, id_aso, id_tenant)
    if not aso:
        raise HTTPException(status_code=404, detail="ASO não encontrado.")
    return aso


@router.post("", response_model=ASOResponse, status_code=status.HTTP_201_CREATED)
def criar_aso(
    payload: ASOCreate,
    request: Request,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    trabalhador = repo_trabalhador.get_by_id(
        db, payload.id_trabalhador, current_tenant.id_tenant
    )
    if not trabalhador:
        raise HTTPException(status_code=404, detail="Trabalhador não encontrado.")
    # Exames vinculados precisam existir e pertencer ao tenant.
    for id_exame in payload.ds_exames_ids or []:
        exame = repo_exame.get_exame_por_id(db, id_exame)
        if not exame or exame.id_tenant != current_tenant.id_tenant:
            raise HTTPException(
                status_code=404, detail=f"Exame {id_exame} não encontrado."
            )
    aso = repo.criar(db, payload, current_tenant.id_tenant, current_user.id_usuario)
    record_audit(db, ACAO_CREATE, id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, ip=client_ip(request), detalhes=f"ASO criado (trabalhador {aso.id_trabalhador}, tipo {aso.ds_tipo})")
    return aso


@router.get("", response_model=list[ASOResponse])
def listar_asos(
    id_trabalhador: Optional[int] = Query(None),
    id_empresa: Optional[int] = Query(None),
    ds_status: Optional[str] = Query(None),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    return repo.listar(
        db, current_tenant.id_tenant, id_trabalhador, id_empresa, ds_status
    )


@router.get("/trabalhador/{id_trabalhador}/ultimo", response_model=UltimoASOResponse)
def ultimo_aso_do_trabalhador(
    id_trabalhador: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    trabalhador = repo_trabalhador.get_by_id(
        db, id_trabalhador, current_tenant.id_tenant
    )
    if not trabalhador:
        raise HTTPException(status_code=404, detail="Trabalhador não encontrado.")
    ultimo = repo.ultimo_finalizado(db, id_trabalhador, current_tenant.id_tenant)
    exames: list[ExameVinculadoResponse] = []
    if ultimo:
        for id_exame in repo.exames_ids(ultimo):
            exame = repo_exame.get_exame_por_id(db, id_exame)
            if exame and exame.id_tenant == current_tenant.id_tenant:
                exames.append(
                    ExameVinculadoResponse(
                        id_exame=exame.id_exame,
                        ds_tipo=exame.ds_tipo,
                        ds_status=exame.ds_status,
                        dt_exame=exame.dt_exame,
                        nm_paciente=exame.nm_paciente,
                    )
                )
    return UltimoASOResponse(aso=ultimo, exames=exames)


@router.get("/{id_aso}", response_model=ASOResponse)
def buscar_aso(
    id_aso: int,
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    return _buscar_aso_ou_404(db, id_aso, current_tenant.id_tenant)


@router.put("/{id_aso}", response_model=ASOResponse)
def atualizar_aso(
    id_aso: int,
    payload: ASOUpdate,
    request: Request,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    aso = _buscar_aso_ou_404(db, id_aso, current_tenant.id_tenant)
    if aso.ds_status == "FINALIZADO":
        raise HTTPException(
            status_code=400, detail="ASO finalizado não pode ser alterado."
        )
    if payload.ds_exames_ids is not None:
        for id_exame in payload.ds_exames_ids:
            exame = repo_exame.get_exame_por_id(db, id_exame)
            if not exame or exame.id_tenant != current_tenant.id_tenant:
                raise HTTPException(
                    status_code=404, detail=f"Exame {id_exame} não encontrado."
                )
    atualizado = repo.atualizar(db, aso, payload)
    record_audit(db, ACAO_UPDATE, id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, ip=client_ip(request), detalhes=f"ASO atualizado (id {id_aso})")
    return atualizado


@router.post("/{id_aso}/finalizar", response_model=ASOResponse)
def finalizar_aso(
    id_aso: int,
    request: Request,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    aso = _buscar_aso_ou_404(db, id_aso, current_tenant.id_tenant)
    if aso.ds_status == "FINALIZADO":
        raise HTTPException(status_code=400, detail="ASO já está finalizado.")
    if not aso.ds_resultado:
        raise HTTPException(
            status_code=400,
            detail="Resultado (APTO, APTO_COM_RESTRICOES ou INAPTO) é obrigatório para finalizar.",
        )
    finalizado = repo.finalizar(db, aso)
    record_audit(db, ACAO_FINALIZE, id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, ip=client_ip(request), detalhes=f"ASO finalizado (id {id_aso}, resultado {aso.ds_resultado})")
    return finalizado


@router.post("/{id_aso}/pdf")
def gerar_pdf(
    id_aso: int,
    request: Request,
    current_user: User = Depends(require_escrita()),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    aso = _buscar_aso_ou_404(db, id_aso, current_tenant.id_tenant)
    trabalhador = repo_trabalhador.get_by_id(
        db, aso.id_trabalhador, current_tenant.id_tenant
    )
    if not trabalhador:
        raise HTTPException(status_code=404, detail="Trabalhador não encontrado.")
    exames = []
    for id_exame in repo.exames_ids(aso):
        exame = repo_exame.get_exame_por_id(db, id_exame)
        if exame and exame.id_tenant == current_tenant.id_tenant:
            exames.append(exame)
    pdf_bytes = gerar_pdf_aso(
        aso,
        trabalhador,
        aso.empresa,
        current_user.nm_usuario,
        current_user.nr_conselho or "",
        current_user.ds_especialidade or "",
        exames_vinculados=exames,
    )
    nm_arquivo = f"aso_{aso.id_aso}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    record_audit(db, ACAO_EXPORT, id_tenant=current_tenant.id_tenant, id_usuario=current_user.id_usuario, ip=client_ip(request), detalhes=f"PDF do ASO exportado: {nm_arquivo}")
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{nm_arquivo}"'},
    )
