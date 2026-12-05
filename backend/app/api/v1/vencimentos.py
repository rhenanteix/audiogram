# app/api/v1/vencimentos.py
"""Vencimentos do periódico & PCMSO (SST — Fase 2).

Somente leitura: lista quem está com o periódico vencendo/vencido, resumo
para o dashboard e exportação CSV. Não há envio de e-mail/WhatsApp nesta
fase — só listagem, contadores e exportação.
"""
import csv
import io

from fastapi import APIRouter, Depends, Query
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.dependencies import get_db, get_current_user, get_current_tenant
from app.db.models import User, Tenant
from app.db.repositories import vencimento as repo
from app.schemas.vencimento import VencimentoItem, VencimentoResumo, VencimentosResponse

router = APIRouter(prefix="/vencimentos", tags=["Vencimentos (SST)"])


@router.get("/resumo", response_model=VencimentoResumo)
def resumo_vencimentos(
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    _items, resumo = repo.calcular_vencimentos(db, current_tenant.id_tenant, dias=90)
    return VencimentoResumo(**resumo)


@router.get("/exportar")
def exportar_vencimentos(
    dias: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    items, _resumo = repo.calcular_vencimentos(db, current_tenant.id_tenant, dias)
    buffer = io.StringIO()
    writer = csv.writer(buffer, delimiter=";")
    writer.writerow(
        [
            "trabalhador",
            "cpf",
            "funcao",
            "setor",
            "empresa",
            "ultimo_aso",
            "validade",
            "dias_restantes",
            "situacao",
        ]
    )
    for item in items:
        writer.writerow(
            [
                item["nm_trabalhador"],
                item["ds_cpf"],
                item["ds_funcao"] or "",
                item["ds_setor"] or "",
                item["nm_empresa"] or "",
                item["dt_ultimo_aso"].isoformat() if item["dt_ultimo_aso"] else "",
                item["dt_validade"].isoformat() if item["dt_validade"] else "",
                item["dias_restantes"] if item["dias_restantes"] is not None else "",
                item["ds_situacao"],
            ]
        )
    csv_bytes = "\ufeff" + buffer.getvalue()  # BOM UTF-8 para abrir certo no Excel
    return StreamingResponse(
        io.BytesIO(csv_bytes.encode("utf-8")),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="vencimentos_{dias}d.csv"'
        },
    )


@router.get("", response_model=VencimentosResponse)
def listar_vencimentos(
    dias: int = Query(30, ge=1, le=365),
    current_user: User = Depends(get_current_user),
    current_tenant: Tenant = Depends(get_current_tenant),
    db: Session = Depends(get_db),
):
    items, _resumo = repo.calcular_vencimentos(db, current_tenant.id_tenant, dias)
    return VencimentosResponse(
        dias=dias,
        total=len(items),
        items=[VencimentoItem(**item) for item in items],
    )
