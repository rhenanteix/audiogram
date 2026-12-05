# app/db/repositories/vencimento.py
"""Cálculo de vencimentos do periódico (Fase 2).

Regra: para cada trabalhador ativo do tenant, pega o último ASO finalizado
com validade. Se não há ASO finalizado → SEM_ASO. Se a validade cai dentro
da janela (hoje + dias) → VENCENDO (ou VENCIDO, se já passou).
Função pura de leitura — não escreve no banco.
"""
from datetime import date, timedelta

from sqlalchemy.orm import Session

from app.db.models import ASO, Trabalhador


def calcular_vencimentos(
    db: Session, id_tenant: int, dias: int, hoje: date | None = None
) -> tuple[list[dict], dict]:
    hoje = hoje or date.today()
    limite = hoje + timedelta(days=dias)

    trabalhadores = (
        db.query(Trabalhador)
        .filter(Trabalhador.id_tenant == id_tenant, Trabalhador.fl_ativo == 1)
        .order_by(Trabalhador.nm_trabalhador.asc())
        .all()
    )

    items: list[dict] = []
    resumo = {
        "vencidos": 0,
        "vencendo_30": 0,
        "vencendo_90": 0,
        "sem_aso": 0,
        "total_trabalhadores": len(trabalhadores),
    }

    for trab in trabalhadores:
        ultimo = (
            db.query(ASO)
            .filter(
                ASO.id_trabalhador == trab.id_trabalhador,
                ASO.id_tenant == id_tenant,
                ASO.ds_status == "FINALIZADO",
            )
            .order_by(ASO.dt_aso.desc(), ASO.id_aso.desc())
            .first()
        )
        nm_empresa = None
        if trab.empresa:
            nm_empresa = trab.empresa.nm_fantasia or trab.empresa.nm_razao_social

        if ultimo is None or ultimo.dt_validade is None:
            resumo["sem_aso"] += 1
            items.append(
                {
                    "id_trabalhador": trab.id_trabalhador,
                    "nm_trabalhador": trab.nm_trabalhador,
                    "ds_cpf": trab.ds_cpf,
                    "ds_funcao": trab.ds_funcao,
                    "ds_setor": trab.ds_setor,
                    "id_empresa": trab.id_empresa,
                    "nm_empresa": nm_empresa,
                    "dt_ultimo_aso": ultimo.dt_aso if ultimo else None,
                    "dt_validade": None,
                    "dias_restantes": None,
                    "ds_situacao": "SEM_ASO",
                }
            )
            continue

        dias_restantes = (ultimo.dt_validade - hoje).days
        if ultimo.dt_validade > limite:
            continue  # fora da janela — periódico em dia
        if dias_restantes < 0:
            resumo["vencidos"] += 1
            situacao = "VENCIDO"
        else:
            situacao = "VENCENDO"
            if dias_restantes <= 30:
                resumo["vencendo_30"] += 1
            if dias_restantes <= 90:
                resumo["vencendo_90"] += 1
        items.append(
            {
                "id_trabalhador": trab.id_trabalhador,
                "nm_trabalhador": trab.nm_trabalhador,
                "ds_cpf": trab.ds_cpf,
                "ds_funcao": trab.ds_funcao,
                "ds_setor": trab.ds_setor,
                "id_empresa": trab.id_empresa,
                "nm_empresa": nm_empresa,
                "dt_ultimo_aso": ultimo.dt_aso,
                "dt_validade": ultimo.dt_validade,
                "dias_restantes": dias_restantes,
                "ds_situacao": situacao,
            }
        )

    items.sort(
        key=lambda i: (i["ds_situacao"] != "VENCIDO", i["dt_validade"] is None, i["dt_validade"])
    )
    return items, resumo
