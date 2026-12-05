# app/core/prazos_aso.py
"""Prazos-padrão do ASO periódico (PCMSO / NR-7).

⚠️ ATENÇÃO — REGRA OPERACIONAL, NÃO VALIDAÇÃO CLÍNICA: os prazos abaixo são
os intervalos usuais da NR-7 para o exame periódico (anual para menores de 18
anos, maiores de 45 anos ou graus de risco 3 e 4; bienal para trabalhadores de
18 a 45 anos nos graus de risco 1 e 2) e servem como *default* do sistema para
calcular a próxima data de vencimento. Um médico do trabalho deve validar os
prazos por função/risco antes de usar em produção — o PCMSO de cada empresa
pode (e deve) definir intervalos menores.

Funções puras e testáveis; não dependem de banco nem de request.
"""
from __future__ import annotations

import calendar
from datetime import date

# Tipos de ASO reconhecidos pelo sistema.
TIPOS_ASO = ("ADMISSIONAL", "PERIODICO", "DEMISSIONAL", "MUDANCA_FUNCAO", "RETORNO_TRABALHO")

# Resultados possíveis do ASO.
RESULTADOS_ASO = ("APTO", "APTO_COM_RESTRICOES", "INAPTO")

# Intervalo padrão do periódico, em meses, por faixa (NR-7).
MESES_PERIODICO_JOVEM_IDOSO_OU_RISCO_ALTO = 12
MESES_PERIODICO_PADRAO = 24

# Validade operacional do ASO de mudança de função / retorno ao trabalho
# (não há regra de periodicidade própria para esses tipos: usa-se 12 meses
# como prazo conservador até o próximo periódico).
MESES_VALIDADE_PADRAO = 12


def adicionar_meses(data: date, meses: int) -> date:
    """Soma meses a uma data, ajustando o dia para o fim do mês se preciso."""
    mes = data.month - 1 + meses
    ano = data.year + mes // 12
    mes = mes % 12 + 1
    dia = min(data.day, calendar.monthrange(ano, mes)[1])
    return date(ano, mes, dia)


def calcular_idade(dt_nascimento: date | None, referencia: date) -> int | None:
    if not dt_nascimento:
        return None
    return referencia.year - dt_nascimento.year - (
        (referencia.month, referencia.day) < (dt_nascimento.month, dt_nascimento.day)
    )


def meses_ate_proximo_periodico(grau_risco: int | None, idade: int | None) -> int:
    """Intervalo do próximo periódico, em meses (NR-7, ver módulo)."""
    if idade is not None and (idade < 18 or idade >= 45):
        return MESES_PERIODICO_JOVEM_IDOSO_OU_RISCO_ALTO
    if grau_risco is not None and grau_risco >= 3:
        return MESES_PERIODICO_JOVEM_IDOSO_OU_RISCO_ALTO
    return MESES_PERIODICO_PADRAO


def calcular_dt_validade(
    ds_tipo: str,
    dt_aso: date,
    grau_risco: int | None = None,
    dt_nascimento: date | None = None,
) -> date | None:
    """Data de validade (próximo periódico) de um ASO.

    - ADMISSIONAL / PERIODICO: próximo periódico pela regra da NR-7.
    - MUDANCA_FUNCAO / RETORNO_TRABALHO: 12 meses (prazo operacional).
    - DEMISSIONAL: None — o demissional encerra o vínculo e não gera
      próximo periódico.
    """
    if ds_tipo == "DEMISSIONAL":
        return None
    if ds_tipo in ("ADMISSIONAL", "PERIODICO"):
        idade = calcular_idade(dt_nascimento, dt_aso)
        meses = meses_ate_proximo_periodico(grau_risco, idade)
        return adicionar_meses(dt_aso, meses)
    if ds_tipo in ("MUDANCA_FUNCAO", "RETORNO_TRABALHO"):
        return adicionar_meses(dt_aso, MESES_VALIDADE_PADRAO)
    raise ValueError(f"Tipo de ASO desconhecido: {ds_tipo}")
