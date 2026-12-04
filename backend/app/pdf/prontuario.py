# app/pdf/prontuario.py
"""Gera PDFs de prontuários clínicos (Prontuário Clínico e Acuidade Visual).

Usa WeasyPrint (HTML + CSS) para renderização fiel, no mesmo padrão visual
do laudo de audiometria (tema navy da Audiogram).
"""
from __future__ import annotations

import base64
import json
import os
from datetime import datetime, date
from typing import TYPE_CHECKING, Any

if TYPE_CHECKING:
    from app.db.models import Exame

# ── Logos ─────────────────────────────────────────────────────────────────────

def _logo_b64(nome: str) -> str:
    path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "assets", nome)
    if not os.path.exists(path):
        return ""
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode()


def _fmt(value: Any) -> str:
    if value is None or value == "":
        return "—"
    return str(value)


def _idade(dt_nasc) -> str:
    if not dt_nasc:
        return "—"
    hoje = date.today()
    anos = hoje.year - dt_nasc.year - ((hoje.month, hoje.day) < (dt_nasc.month, dt_nasc.day))
    meses = (hoje.month - dt_nasc.month) % 12
    return f"{anos} anos" + (f" e {meses} meses" if meses else "")


# ── Estilo base compartilhado ──────────────────────────────────────────────────

_BASE_CSS = """
@page { size: A4; margin: 14mm 12mm 16mm 12mm; }
* { box-sizing: border-box; }
body { font-family: 'Helvetica Neue', Arial, sans-serif; color: #1f2430; font-size: 10px; margin: 0; }
h1 { font-size: 16px; margin: 0; color: #0a0f1e; letter-spacing: -0.01em; }
h2 { font-size: 11.5px; margin: 14px 0 6px; color: #0a0f1e; border-left: 4px solid #7aa2ff; padding-left: 8px; }
.inst-header { background: linear-gradient(135deg, #0a0f1e 0%, #141b33 100%); color: #fff; border-radius: 10px; padding: 14px 16px; margin-bottom: 12px; }
.inst-header-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.inst-header-logo img { height: 34px; object-fit: contain; }
.inst-header-title h1 { color: #fff; font-size: 15px; }
.inst-header-data { display: flex; justify-content: space-between; margin-top: 10px; padding-top: 10px; border-top: 1px solid rgba(255,255,255,0.15); }
.inst-header-data .nm-paciente { font-size: 13px; font-weight: bold; color: #7aa2ff; margin-bottom: 3px; }
.inst-header-data-left div, .inst-header-data-right div { margin: 1px 0; font-size: 9.5px; color: #c7cede; }
.inst-header-data-right { text-align: right; }
table { width: 100%; border-collapse: collapse; margin: 4px 0; }
th, td { border: 1px solid #e2e6ef; padding: 5px 7px; text-align: left; vertical-align: top; }
th { background: #f4f6fb; font-weight: 600; color: #0a0f1e; }
.badge-rascunho { color: #e67e22; font-weight: bold; }
.badge-finalizado { color: #27ae60; font-weight: bold; }
.tag { display: inline-block; padding: 2px 7px; border-radius: 8px; font-size: 8.5px; font-weight: bold; }
.tag-sim { background: #fde8e8; color: #c0392b; }
.tag-nao { background: #e8f5e9; color: #2e7d32; }
.obs { background: #fafafa; border: 1px solid #e2e6ef; padding: 6px 9px; border-radius: 6px; line-height: 1.4; min-height: 16px; }
.assinatura { margin-top: 26px; text-align: center; page-break-inside: avoid; }
.assinatura .linha { border-top: 1px solid #333; width: 240px; margin: 0 auto 4px; }
.assinatura strong { font-size: 10px; }
.assinatura .sub { font-size: 8.5px; color: #666; }
.app-footer { margin-top: 20px; padding-top: 8px; border-top: 1px solid #e6e9f0; display: flex; align-items: center; justify-content: center; gap: 8px; }
.app-footer img { height: 20px; object-fit: contain; }
.app-footer-name { font-size: 11px; font-weight: bold; color: #4a59c4; }
.grid-2 { display: flex; gap: 10px; }
.grid-2 > div { flex: 1; }
.card { border: 1px solid #e2e6ef; border-radius: 8px; padding: 10px 12px; margin-bottom: 8px; }
.card-title { font-weight: bold; color: #0a0f1e; margin-bottom: 6px; font-size: 10.5px; }
"""


def _header(exame: "Exame", titulo: str) -> str:
    logo_app = _logo_b64("loguinho.jpeg")
    dt_nasc = getattr(exame, "dt_nascimento_paciente", None)
    dt_nasc_str = dt_nasc.strftime("%d/%m/%Y") if dt_nasc else "—"
    dt = exame.dt_exame
    dt_data_str = dt.strftime("%d/%m/%Y") if dt else "—"
    dt_hora_str = dt.strftime("%H:%M") if dt else "—"
    logo_html = (
        f'<img src="data:image/jpeg;base64,{logo_app}" alt="Audiogram">'
        if logo_app
        else '<span style="font-weight:bold;color:#7aa2ff;">Audiogram</span>'
    )
    return f"""
<div class="inst-header">
  <div class="inst-header-top">
    <div class="inst-header-logo">{logo_html}</div>
    <div class="inst-header-title"><h1>{titulo}</h1></div>
    <div class="inst-header-logo" style="text-align:right;">
      <span style="font-weight:bold;color:#7aa2ff; font-size:12px;">Audiogram</span>
    </div>
  </div>
  <div class="inst-header-data">
    <div class="inst-header-data-left">
      <div class="nm-paciente">{getattr(exame, 'nm_paciente', None) or f'Cód. {exame.id_paciente}'}</div>
      <div><strong>Nascimento:</strong> {dt_nasc_str} &nbsp;|&nbsp; <strong>Idade:</strong> {_idade(dt_nasc)}</div>
      <div><strong>Cód. Paciente:</strong> {exame.id_paciente}</div>
    </div>
    <div class="inst-header-data-right">
      <div><strong>Atendimento:</strong> {exame.id_atendimento or '—'}</div>
      <div><strong>Data:</strong> {dt_data_str} &nbsp; <strong>Hora:</strong> {dt_hora_str}</div>
      <div><strong>Status:</strong> <span class="{'badge-finalizado' if exame.ds_status == 'FINALIZADO' else 'badge-rascunho'}">{exame.ds_status}</span></div>
    </div>
  </div>
</div>
"""


def _footer() -> str:
    logo_app = _logo_b64("loguinho.jpeg")
    img = f'<img src="data:image/jpeg;base64,{logo_app}" alt="Audiogram">' if logo_app else ""
    return f'<div class="app-footer">{img}<span class="app-footer-name">Audiogram</span></div>'


def _assinatura(nm_usuario: str, nr_conselho: str, ds_especialidade: str = "") -> str:
    sub = ""
    if nr_conselho:
        sub += f"<div class='sub'>{nr_conselho}</div>"
    sub += f"<div class='sub'>{ds_especialidade or 'Responsável pelo exame'}</div>"
    return f"""
<div class="assinatura">
  <div class="linha"></div>
  <strong>{nm_usuario}</strong>
  {sub}
</div>
"""


def _wrap(body: str) -> str:
    return f"<html><head><meta charset='utf-8'><style>{_BASE_CSS}</style></head><body>{body}</body></html>"


# ── Prontuário Clínico ─────────────────────────────────────────────────────────

_ANAMNESE_DIRIGIDA = [
    ("tabagismo", "Tabagismo"),
    ("diabetes", "Diabetes"),
    ("vertigens", "Vertigens"),
    ("pat_digestivas", "Pat. Digestivas"),
    ("varizes", "Varizes"),
    ("pat_art", "Pat. Articulares"),
    ("hemorroidas", "Hemorróidas"),
    ("has", "HAS"),
    ("alteracao_coluna", "Alteração Coluna"),
    ("hernia", "Hérnia"),
    ("alergias", "Alergias"),
    ("etilismo", "Etilismo"),
    ("cefaleia", "Cefaléia"),
    ("epilepsia", "Epilepsia"),
    ("edema_mmii", "Edema MMII"),
    ("outros_sist", "Outros Sist."),
    ("medicamentos", "Faz uso de Medicamentos"),
    ("gestacoes", "Gestações e Partos"),
]


def _html_prontuario_clinico(exame: "Exame", dados: dict, nm_usuario: str, nr_conselho: str, ds_especialidade: str) -> str:
    fis = dados.get("avaliacao_fisica", {}) or {}
    obs = (dados.get("observacoes") or exame.ds_observacoes or "").strip()

    linhas = []
    for chave, rotulo in _ANAMNESE_DIRIGIDA:
        val = dados.get(chave)
        tag = ""
        if val is True or val == "Sim":
            tag = '<span class="tag tag-sim">Sim</span>'
        elif val is False or val == "Não":
            tag = '<span class="tag tag-nao">Não</span>'
        else:
            tag = _fmt(val)
        linhas.append(f"<tr><th style='width:55%;'>{rotulo}</th><td>{tag}</td></tr>")

    body = _header(exame, "Prontuário Clínico")
    body += "<h2>Avaliação Física</h2>"
    body += f"""
<table>
  <tr><th style="width:25%;">Altura</th><td style="width:25%;">{_fmt(fis.get('altura'))}</td>
      <th style="width:25%;">Peso</th><td style="width:25%;">{_fmt(fis.get('peso'))}</td></tr>
  <tr><th>IMC</th><td>{_fmt(fis.get('imc'))}</td>
      <th>Pressão Arterial</th><td>{_fmt(fis.get('pressao'))}</td></tr>
</table>
"""
    body += "<h2>Anamnese Dirigida</h2>"
    body += f"<table><tbody>{''.join(linhas)}</tbody></table>"
    body += "<h2>Observações</h2>"
    body += f"<div class='obs'>{obs.replace(chr(10), '<br>') or '—'}</div>"
    body += _assinatura(nm_usuario, nr_conselho, ds_especialidade)
    body += _footer()
    return _wrap(body)


# ── Acuidade Visual (premium) ──────────────────────────────────────────────────

_ACUIDADE_VALORES = ["20/20", "20/25", "20/30", "20/40", "20/50", "20/70", "20/100", "20/200"]


def _celula_acuidade(bloco: dict, prefixo: str) -> str:
    sem = bloco.get(f"{prefixo}_sem")
    com = bloco.get(f"{prefixo}_com")
    sem_txt = f"<b>{sem}</b>" if sem else "—"
    com_txt = f"<b>{com}</b>" if com else "—"
    return f"""
<tr>
  <th>{'Olho Direito (OD)' if prefixo == 'od' else 'Olho Esquerdo (OE)'}</th>
  <td style="text-align:center;">{sem_txt}</td>
  <td style="text-align:center;">{com_txt}</td>
</tr>
"""


def _html_acuidade_visual(exame: "Exame", dados: dict, nm_usuario: str, nr_conselho: str, ds_especialidade: str) -> str:
    tipo_exame = _fmt(dados.get("tipo_exame"))
    od = dados.get("od", {}) or {}
    oe = dados.get("oe", {}) or {}
    campo = dados.get("campo_visual", {}) or {}
    cromatica = dados.get("visao_cromatica") or "Sem Alteração"
    estereoscopica = dados.get("visao_estereoscopica") or "Normal (Identifica 3 pontos)"
    ofuscamento = _fmt(dados.get("ofuscamento_tempo"))
    obs = (dados.get("observacoes") or exame.ds_observacoes or "").strip()

    def campo_linha(rotulo: str, chave: str) -> str:
        v = campo.get(chave) or "—"
        return f"<tr><th style='width:40%;'>{rotulo}</th><td>{v}</td></tr>"

    body = _header(exame, "Atestado de Acuidade Visual")
    body += f"""
<div style="margin: 4px 0 10px; font-size: 10px;">
  <strong>Tipo de Exame:</strong> {tipo_exame}
</div>
"""
    # Acuidade visual OD/OE
    body += "<h2>Acuidade Visual</h2>"
    body += """
<table>
  <thead>
    <tr class="freq-header">
      <th style="width:34%;">Olho</th>
      <th style="text-align:center;">Sem Correção</th>
      <th style="text-align:center;">Com Correção</th>
    </tr>
  </thead>
  <tbody>
"""
    body += _celula_acuidade(od, "od")
    body += _celula_acuidade(oe, "oe")
    body += "</tbody></table>"

    # Campo visual
    body += "<h2>Campo Visual</h2>"
    body += "<div class='grid-2'>"
    body += f"""
<div class="card">
  <div class="card-title">Olho Direito (OD)</div>
  <table>
    {campo_linha('Visão Nasal', 'od_nasal')}
    {campo_linha('Visão Temporal', 'od_temporal')}
  </table>
</div>
"""
    body += f"""
<div class="card">
  <div class="card-title">Olho Esquerdo (OE)</div>
  <table>
    {campo_linha('Visão Nasal', 'oe_nasal')}
    {campo_linha('Visão Temporal', 'oe_temporal')}
  </table>
</div>
"""
    body += "</div>"

    # Visão cromática / estereoscópica / ofuscamento
    body += "<h2>Visão Cromática, Estereoscópica e Noturna</h2>"
    body += f"""
<table>
  <tr><th style="width:40%;">Visão Cromática</th><td>{cromatica}</td></tr>
  <tr><th>Visão Estereoscópica</th><td>{estereoscopica}</td></tr>
  <tr><th>Teste de Ofuscação e Visão Noturna (Tempo)</th><td>{ofuscamento}</td></tr>
</table>
"""
    body += "<h2>Observações</h2>"
    body += f"<div class='obs'>{obs.replace(chr(10), '<br>') or '—'}</div>"
    body += _assinatura(nm_usuario, nr_conselho, ds_especialidade)
    body += _footer()
    return _wrap(body)


# ── Entrada pública ────────────────────────────────────────────────────────────

def gerar_pdf_modelo(
    ds_tipo: str,
    nm_usuario: str = "",
    nr_conselho: str = "",
    ds_especialidade: str = "",
) -> bytes:
    """Gera um PDF de prontuário em branco (modelo/template) para o tipo informado."""
    from types import SimpleNamespace

    exame = SimpleNamespace(
        id_exame=0,
        id_paciente=0,
        nm_paciente="",
        id_atendimento=None,
        dt_nascimento_paciente=None,
        dt_exame=datetime.now(),
        ds_status="RASCUNHO",
        ds_observacoes="",
        ds_tipo=ds_tipo,
        ds_dados=None,
    )
    return gerar_pdf_prontuario(exame, nm_usuario, nr_conselho, ds_especialidade)


def gerar_pdf_prontuario(
    exame: "Exame",
    nm_usuario: str,
    nr_conselho: str,
    ds_especialidade: str = "",
) -> bytes:
    if exame.ds_tipo == "ACUIDADE_VISUAL":
        from weasyprint import HTML
        dados = {}
        if exame.ds_dados:
            try:
                dados = json.loads(exame.ds_dados)
            except (ValueError, TypeError):
                dados = {}
        html = _html_acuidade_visual(exame, dados, nm_usuario, nr_conselho, ds_especialidade)
        return HTML(string=html).write_pdf()

    if exame.ds_tipo == "PRONTUARIO_CLINICO":
        from weasyprint import HTML
        dados = {}
        if exame.ds_dados:
            try:
                dados = json.loads(exame.ds_dados)
            except (ValueError, TypeError):
                dados = {}
        html = _html_prontuario_clinico(exame, dados, nm_usuario, nr_conselho, ds_especialidade)
        return HTML(string=html).write_pdf()

    # Demais prontuários clínicos (config-driven)
    from app.pdf.prontuarios_clinicos import gerar_pdf_prontuario_clinico
    return gerar_pdf_prontuario_clinico(exame, nm_usuario, nr_conselho, ds_especialidade)