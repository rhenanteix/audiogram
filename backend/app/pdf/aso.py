# app/pdf/aso.py
"""Gera o PDF do Atestado de Saúde Ocupacional (ASO — NR-7 / PCMSO).

Reutiliza os helpers de app/pdf/prontuario.py (_header, _footer, _assinatura,
_wrap, _fmt, _idade) — nada duplicado aqui. O _header espera um objeto com a
forma de Exame, por isso o ASO é adaptado para um SimpleNamespace com os
campos que ele lê (nm_paciente, dt_nascimento_paciente, dt_exame, id_paciente,
id_atendimento, ds_status).
"""
from __future__ import annotations

import json
from datetime import datetime
from types import SimpleNamespace
from typing import TYPE_CHECKING

from app.pdf.prontuario import _header, _footer, _assinatura, _wrap, _fmt, _idade

if TYPE_CHECKING:
    from app.db.models import ASO, Empresa, Trabalhador, Exame

_TIPO_LABEL = {
    "ADMISSIONAL": "Admissional",
    "PERIODICO": "Periódico",
    "DEMISSIONAL": "Demissional",
    "MUDANCA_FUNCAO": "Mudança de Função",
    "RETORNO_TRABALHO": "Retorno ao Trabalho",
}

_RESULTADO_LABEL = {
    "APTO": "APTO",
    "APTO_COM_RESTRICOES": "APTO COM RESTRIÇÕES",
    "INAPTO": "INAPTO",
}


def _exame_para_header(aso: "ASO", trabalhador: "Trabalhador") -> SimpleNamespace:
    dt_aso = aso.dt_aso
    dt_exame = datetime(dt_aso.year, dt_aso.month, dt_aso.day, 0, 0)
    return SimpleNamespace(
        id_paciente=trabalhador.id_trabalhador,
        nm_paciente=trabalhador.nm_trabalhador,
        dt_nascimento_paciente=trabalhador.dt_nascimento,
        id_atendimento=None,
        dt_exame=dt_exame,
        ds_status=aso.ds_status,
        ds_observacoes=aso.ds_observacoes or "",
    )


def _html_aso(
    aso: "ASO",
    trabalhador: "Trabalhador",
    empresa: "Empresa",
    nm_usuario: str,
    nr_conselho: str,
    ds_especialidade: str = "",
    exames_vinculados: list["Exame"] | None = None,
) -> str:
    exame = _exame_para_header(aso, trabalhador)
    tipo = _TIPO_LABEL.get(aso.ds_tipo, aso.ds_tipo)
    resultado = _RESULTADO_LABEL.get(aso.ds_resultado or "", "—")
    validade = aso.dt_validade.strftime("%d/%m/%Y") if aso.dt_validade else "—"
    dt_aso = aso.dt_aso.strftime("%d/%m/%Y") if aso.dt_aso else "—"
    dt_nasc = (
        trabalhador.dt_nascimento.strftime("%d/%m/%Y")
        if trabalhador.dt_nascimento
        else "—"
    )
    dt_adm = (
        trabalhador.dt_admissao.strftime("%d/%m/%Y")
        if trabalhador.dt_admissao
        else "—"
    )

    exames_html = ""
    if exames_vinculados:
        linhas = "".join(
            f"<tr><td>{e.id_exame}</td><td>{_fmt(e.ds_tipo)}</td>"
            f"<td>{_fmt(e.ds_status)}</td>"
            f"<td>{e.dt_exame.strftime('%d/%m/%Y') if e.dt_exame else '—'}</td></tr>"
            for e in exames_vinculados
        )
        exames_html = f"""
<h2>Exames Vinculados</h2>
<table>
  <thead><tr><th>Cód.</th><th>Tipo</th><th>Status</th><th>Data</th></tr></thead>
  <tbody>{linhas}</tbody>
</table>
"""

    body = _header(exame, "Atestado de Saúde Ocupacional — ASO")
    body += f"""
<h2>Dados da Empresa</h2>
<table>
  <tr><th style="width:25%;">Razão Social</th><td style="width:75%;">{_fmt(empresa.nm_razao_social)}</td></tr>
  <tr><th>Nome Fantasia</th><td>{_fmt(empresa.nm_fantasia)}</td></tr>
  <tr><th>CNPJ</th><td>{_fmt(empresa.ds_cnpj)}</td></tr>
  <tr><th>CNAE</th><td>{_fmt(empresa.ds_cnae)}</td></tr>
  <tr><th>Grau de Risco (NR-4)</th><td>{_fmt(empresa.nr_grau_risco)}</td></tr>
</table>

<h2>Dados do Trabalhador</h2>
<table>
  <tr><th style="width:25%;">Nome</th><td style="width:75%;">{_fmt(trabalhador.nm_trabalhador)}</td></tr>
  <tr><th>CPF</th><td>{_fmt(trabalhador.ds_cpf)}</td></tr>
  <tr><th>Nascimento</th><td>{dt_nasc} &nbsp;|&nbsp; <strong>Idade:</strong> {_idade(trabalhador.dt_nascimento)}</td></tr>
  <tr><th>Função</th><td>{_fmt(trabalhador.ds_funcao)}</td></tr>
  <tr><th>Setor</th><td>{_fmt(trabalhador.ds_setor)}</td></tr>
  <tr><th>Admissão</th><td>{dt_adm}</td></tr>
</table>

<h2>Exame Ocupacional</h2>
<table>
  <tr><th style="width:25%;">Tipo de ASO</th><td style="width:75%;">{tipo}</td></tr>
  <tr><th>Data do ASO</th><td>{dt_aso}</td></tr>
  <tr><th>Validade (próximo periódico)</th><td>{validade}</td></tr>
  <tr><th>Resultado</th><td><strong>{resultado}</strong></td></tr>
</table>

<h2>Riscos Ocupacionais</h2>
<div class="obs">{(aso.ds_riscos or '').replace(chr(10), '<br>') or '—'}</div>

<h2>Restrições</h2>
<div class="obs">{(aso.ds_restricoes or '').replace(chr(10), '<br>') or '—'}</div>
"""
    body += exames_html
    body += f"""
<h2>Observações</h2>
<div class="obs">{(aso.ds_observacoes or '').replace(chr(10), '<br>') or '—'}</div>

<p style="margin-top: 14px; line-height: 1.5;">
Atesto que o(a) trabalhador(a) acima identificado(a) foi examinado(a) e
considerado(a) <strong>{resultado}</strong> para a função, conforme o
Programa de Controle Médico de Saúde Ocupacional — PCMSO (NR-7).
</p>
"""
    body += _assinatura(nm_usuario, nr_conselho, ds_especialidade)
    body += _footer()
    return _wrap(body)


def gerar_pdf_aso(
    aso: "ASO",
    trabalhador: "Trabalhador",
    empresa: "Empresa",
    nm_usuario: str,
    nr_conselho: str,
    ds_especialidade: str = "",
    exames_vinculados: list["Exame"] | None = None,
) -> bytes:
    from weasyprint import HTML

    html = _html_aso(
        aso, trabalhador, empresa, nm_usuario, nr_conselho, ds_especialidade,
        exames_vinculados=exames_vinculados,
    )
    return HTML(string=html).write_pdf()
