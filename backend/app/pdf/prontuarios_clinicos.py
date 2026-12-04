# app/pdf/prontuarios_clinicos.py
"""Geradores de PDF para os prontuários clínicos config-driven.

Reaproveitam o cabeçalho/rodapé/assinatura do módulo `prontuario.py`.
Cada função recebe o Exame e o dict `ds_dados` (plano) e devolve o HTML.
"""
from __future__ import annotations

from typing import TYPE_CHECKING, Any

from app.pdf.prontuario import _header, _footer, _assinatura, _wrap, _fmt

if TYPE_CHECKING:
    from app.db.models import Exame


def _tag(valor: Any) -> str:
    if valor is True or valor == "Sim":
        return '<span class="tag tag-sim">Sim</span>'
    if valor is False or valor == "Não":
        return '<span class="tag tag-nao">Não</span>'
    return _fmt(valor)


def _tabela(titulo: str, pares: list[tuple[str, Any]]) -> str:
    linhas = "".join(f"<tr><th style='width:55%;'>{r}</th><td>{_tag(v)}</td></tr>" for r, v in pares)
    return f"<h2>{titulo}</h2><table><tbody>{linhas}</tbody></table>"


def _texto(titulo: str, valor: Any) -> str:
    txt = _fmt(valor)
    if txt == "—":
        return ""
    return f"<h2>{titulo}</h2><div class='obs'>{str(valor).replace(chr(10), '<br>')}</div>"


def _cabecalho(exame: "Exame", titulo: str, dados: dict, nm_usuario: str, nr_conselho: str, ds_especialidade: str) -> str:
    obs = (dados.get("observacoes") or exame.ds_observacoes or "").strip()
    body = _header(exame, titulo)
    return body, obs


def _rodape(exame: "Exame", obs: str, nm_usuario: str, nr_conselho: str, ds_especialidade: str) -> str:
    body = _texto("Observações", obs)
    body += _assinatura(nm_usuario, nr_conselho, ds_especialidade)
    body += _footer()
    return body


# ── Anamnese Audiológica ───────────────────────────────────────────────────────

def _html_anamnese_audiologica(exame, dados, nm_usuario, nr_conselho, ds_especialidade) -> str:
    body, obs = _cabecalho(exame, "Anamnese Audiológica", dados, nm_usuario, nr_conselho, ds_especialidade)
    body += _tabela("Empresa", [("Razão Social", dados.get("razao_social")), ("CPF", dados.get("cpf_empresa"))])
    body += _tabela("Histórico de Saúde Auditiva", [
        ("Já realizou exame de audiometria?", dados.get("exame_audiometria")),
        ("Última vez", dados.get("ultima_vez")),
        ("Grau da perda", dados.get("grau_perda")),
        ("Usa aparelho auditivo?", dados.get("aparelho_auditivo")),
        ("Tratamentos de audição", dados.get("tratamento_audicao")),
        ("Perda auditiva diagnosticada?", dados.get("perda_diagnosticada")),
    ])
    body += _tabela("Histórico Familiar", [
        ("Alguém na família possui perda auditiva?", dados.get("familia_perda")),
        ("Dificuldade em ambientes silenciosos?", dados.get("dif_silencioso")),
        ("Dificuldade em ambientes ruidosos?", dados.get("dif_ruidoso")),
        ("Episódios de tontura/vertigem?", dados.get("tontura")),
        ("Secreção no ouvido?", dados.get("secrecao_ouvido")),
        ("Tem zumbido?", dados.get("zumbido")),
    ])
    body += _tabela("Exposição Ocupacional a Ruído", [
        ("Trabalha em ambiente com ruído?", dados.get("ambiente_ruido")),
        ("Intensidade do ruído", dados.get("intensidade_ruido")),
        ("Empresa disponibiliza EPI auditivo?", dados.get("epi_disponibiliza")),
        ("Utiliza EPI?", dados.get("utiliza_epi")),
        ("Zumbido após a jornada?", dados.get("zumbido_apos_jornada")),
    ])
    body += _tabela("Exposição a Outros Fatores de Risco", [
        ("Contato com substâncias químicas?", dados.get("substancias_quimicas")),
        ("Lazer com ruído elevado?", dados.get("lazer_ruido")),
        ("Usa serra/esmeril/etc. fora do trabalho?", dados.get("equipamentos_casa")),
        ("Anda em veículos com sons elevados?", dados.get("veiculos")),
        ("Exposição a estouro/explosão?", dados.get("estouro_explosao")),
        ("Já teve perfuração timpânica?", dados.get("perfuracao_timp")),
    ])
    body += _rodape(exame, obs, nm_usuario, nr_conselho, ds_especialidade)
    return _wrap(body)


# ── Avaliação Psicossocial ─────────────────────────────────────────────────────

def _html_avaliacao_psicossocial(exame, dados, nm_usuario, nr_conselho, ds_especialidade) -> str:
    body, obs = _cabecalho(exame, "Avaliação Psicossocial", dados, nm_usuario, nr_conselho, ds_especialidade)
    body += _tabela("Antecedentes Pessoais", [
        ("Antecedente psiquiátrico?", dados.get("antecedente_psiquiatrico")),
        ("Familiares com antecedentes psiquiátricos?", dados.get("familiares_psiquiatricos")),
        ("Já teve convulsões?", dados.get("convulsões")),
        ("Faz uso de bebidas alcoólicas?", dados.get("alcool")),
        ("Frequência (álcool)", dados.get("frequencia_alcool")),
        ("Faz ou fez uso de drogas?", dados.get("drogas")),
        ("Quais drogas?", dados.get("quais_drogas")),
        ("Faz uso de medicamento?", dados.get("medicamentos")),
        ("Qual(is) medicamento?", dados.get("quais_medicamentos")),
        ("Frequência (medicamento)", dados.get("frequencia_medicamentos")),
    ])
    body += _tabela("Percepções", [
        ("Ouve vozes de pessoas ausentes?", dados.get("ouvir_vozes")),
        ("Enxerga vultos/visões?", dados.get("enxergar_vultos")),
        ("Sente-se perseguido?", dados.get("perseguido")),
        ("Obrigado a agir contra a vontade?", dados.get("obrigado_agir")),
        ("Comportamento compulsivo?", dados.get("compulsivo")),
        ("Sentimento de tristeza/desânimo?", dados.get("tristeza")),
        ("Crises de choro?", dados.get("crises_choro")),
        ("Sentimento de abandono?", dados.get("abandono")),
        ("Insônia ou sono interrompido?", dados.get("insonia")),
        ("Dúvidas sobre a própria capacidade?", dados.get("duvidas_capacidade")),
    ])
    body += _tabela("Sintomas Cognitivos", [
        ("Falta ou excesso de apetite?", dados.get("falta_apetite")),
        ("Vontade de isolar-se?", dados.get("isolar")),
        ("Mau-humor ou irritação?", dados.get("mau_humor")),
        ("Cansaço com facilidade?", dados.get("cansaco")),
        ("Agressividade?", dados.get("agressividade")),
        ("Desejo de morrer ou se matar?", dados.get("desejo_morrer")),
        ("Preocupações permanentes?", dados.get("preocupacoes")),
        ("Agitação?", dados.get("agitacao")),
        ("Medo de altura?", dados.get("medo_altura")),
        ("Medo de espaços fechados?", dados.get("medo_fechados")),
        ("Medo de escuro?", dados.get("medo_escuro")),
        ("Possui outros medos?", dados.get("outros_medos")),
        ("Quais medos?", dados.get("quais_medos")),
    ])
    body += _tabela("Preenchimento Médico", [
        ("Localiza-se no tempo e espaço?", dados.get("localiza_tempo")),
        ("Alteração na fala?", dados.get("alteracao_fala")),
        ("Gesticulação/mímica facial normais?", dados.get("gesticulacao_normal")),
    ])
    body += _rodape(exame, obs, nm_usuario, nr_conselho, ds_especialidade)
    return _wrap(body)


# ── Prontuário Médico ──────────────────────────────────────────────────────────

def _html_prontuario_medico(exame, dados, nm_usuario, nr_conselho, ds_especialidade) -> str:
    body, obs = _cabecalho(exame, "Prontuário Médico", dados, nm_usuario, nr_conselho, ds_especialidade)
    body += _tabela("Triagem", [
        ("Peso", dados.get("peso")), ("Altura", dados.get("altura")),
        ("P.A.", dados.get("pa")), ("Pul.", dados.get("pul")),
    ])
    body += _tabela("Acuidade Visual", [("Olho Direito (OD)", dados.get("od")), ("Olho Esquerdo (OE)", dados.get("oe"))])
    body += _tabela("Preenchimento Médico", [
        ("Cabeça/Pescoço", dados.get("cabeca_pescoco")), ("Tórax", dados.get("torax")),
        ("Abdômen", dados.get("abdomen")), ("Membros Superiores", dados.get("membros_superiores")),
        ("Membros Inferiores", dados.get("membros_inferiores")), ("Coluna", dados.get("coluna")),
        ("Outros dados", dados.get("outros_dados")),
    ])
    body += _tabela("Patologias Encontradas", [
        ("Angiológicos", dados.get("pat_angiologicos")), ("Cardiovascular", dados.get("pat_cardiovascular")),
        ("Dermatológicos", dados.get("pat_dermatologicos")), ("Emocionais", dados.get("pat_emocionais")),
        ("Endocrinológicas", dados.get("pat_endocrinologicos")), ("Gastrointestinais", dados.get("pat_gastrointestinais")),
        ("Gineco/Obstétricas", dados.get("pat_gineco")), ("Hematológicas", dados.get("pat_hematologicos")),
        ("Hipertensão Arterial", dados.get("pat_has")), ("Imunológicas", dados.get("pat_imunologicos")),
        ("Neoplasias", dados.get("pat_neoplasias")), ("Reumatológicas", dados.get("pat_reumatologicos")),
        ("Urológicas", dados.get("pat_urologicos")),
    ])
    body += _tabela("Hipótese de Doença Ocupacional", [
        ("Mus. Ligamentar", dados.get("hip_mus_ligamentar")), ("Dermatológicas", dados.get("hip_dermatologicas")),
        ("Intoxicações Químicas", dados.get("hip_intoxicacoes")), ("Ind. por ruídos", dados.get("hip_ind_ruidos")),
        ("Pulmonares", dados.get("hip_pulmonares")), ("Coluna", dados.get("hip_coluna")),
    ])
    body += _texto("Diagnósticos Clínicos", dados.get("diagnosticos"))
    body += _texto("Riscos Ocupacionais Específicos", dados.get("riscos"))
    body += _texto("Exames e Procedimentos", dados.get("exames"))
    body += _rodape(exame, obs, nm_usuario, nr_conselho, ds_especialidade)
    return _wrap(body)


# ── Questionário Médico ────────────────────────────────────────────────────────

def _html_questionario_medico(exame, dados, nm_usuario, nr_conselho, ds_especialidade) -> str:
    body, obs = _cabecalho(exame, "Questionário Médico", dados, nm_usuario, nr_conselho, ds_especialidade)
    body += _tabela("Tipo de Exame", [("Tipo de Exame", dados.get("tipo_exame"))])
    body += _tabela("Triagem", [
        ("Peso", dados.get("peso")), ("P.A.", dados.get("pa")),
        ("Pul.", dados.get("pul")), ("Altura", dados.get("altura")),
    ])
    alternativas = [
        ("Restrição para levantamento de peso", "restricao_peso", "restricao_peso_desc"),
        ("Doença do coração", "doenca_coracao", "doenca_coracao_desc"),
        ("Hérnia", "hernia", "hernia_desc"),
        ("Doença dos rins", "doenca_rins", "doenca_rins_desc"),
        ("Dor para urinar", "dor_urinar", "dor_urinar_desc"),
        ("Dor de ouvido", "dor_ouvido", "dor_ouvido_desc"),
        ("Dor de cabeça", "dor_cabeca", "dor_cabeca_desc"),
        ("Dor nas costas", "dor_costas", "dor_costas_desc"),
        ("Dor nas juntas", "dor_juntas", "dor_juntas_desc"),
        ("Doenças de pele", "doencas_pele", "doencas_pele_desc"),
        ("Problemas de estômago", "problemas_estomago", "problemas_estomago_desc"),
        ("Epilepsia", "epilepsia", "epilepsia_desc"),
        ("Teve COVID-19", "covid", "covid_desc"),
        ("Possui deficiência física", "deficiencia_fisica", "deficiencia_fisica_desc"),
        ("Deficiência visual", "deficiencia_visual", "deficiencia_visual_desc"),
        ("Deficiência auditiva", "deficiencia_auditiva", "deficiencia_auditiva_desc"),
        ("Faz uso de remédios controlados", "remedios_controlados", "remedios_controlados_desc"),
        ("Alergia a medicamentos", "alergia_medicamentos", "alergia_medicamentos_desc"),
        ("Teve acidente de trabalho", "acidente_trabalho", "acidente_trabalho_desc"),
        ("Cirurgias", "cirurgias", "cirurgias_desc"),
        ("Outros", "outros", "outros_desc"),
    ]
    pares = []
    for rotulo, chave, desc in alternativas:
        pares.append((rotulo, dados.get(chave)))
        d = dados.get(desc)
        if d:
            pares.append((f"  ↳ {rotulo} (descrição)", d))
    body += _tabela("Alternativas (descreva se positivo)", pares)
    body += _tabela("Antecedentes Familiares", [
        ("Tuberculose", dados.get("af_tuberculose")), ("Asma", dados.get("af_asma")),
        ("Câncer", dados.get("af_cancer")), ("Reumatismo", dados.get("af_reumatismo")),
        ("Diabetes", dados.get("af_diabetes")), ("Pressão Alta", dados.get("af_pressao")),
        ("Infarto", dados.get("af_infarto")),
    ])
    body += _tabela("Hábitos de Vida", [
        ("Fuma?", dados.get("fuma")), ("Consome bebida alcoólica?", dados.get("bebida")),
        ("Pratica atividade física?", dados.get("atividade_fisica")), ("Quais?", dados.get("quais_atividade")),
        ("Já consumiu drogas?", dados.get("drogas")),
    ])
    body += _tabela("Gênero Feminino", [
        ("Você é do gênero feminino?", dados.get("genero_feminino")),
        ("Está amamentando?", dados.get("amamentando")), ("Está grávida?", dados.get("gravida")),
        ("Data da última menstruação", dados.get("ultima_menstruacao")),
    ])
    body += _rodape(exame, obs, nm_usuario, nr_conselho, ds_especialidade)
    return _wrap(body)


# ── Teste de Romberg ───────────────────────────────────────────────────────────

def _html_teste_romberg(exame, dados, nm_usuario, nr_conselho, ds_especialidade) -> str:
    body, obs = _cabecalho(exame, "Teste de Romberg", dados, nm_usuario, nr_conselho, ds_especialidade)
    body += _tabela("Tipo de Exame", [("Tipo de Exame", dados.get("tipo_exame"))])
    body += _tabela("Avaliação Física", [("Altura", dados.get("altura")), ("Peso", dados.get("peso"))])
    alternativas = [
        ("Pega peso diariamente?", "pega_peso", "pega_peso_desc"),
        ("Faz uso de remédios controlados?", "remedios_controlados", "remedios_controlados_desc"),
        ("Teve acidente de trabalho?", "acidente_trabalho", "acidente_trabalho_desc"),
        ("Cirurgia?", "cirurgia", "cirurgia_desc"),
        ("Fraturas?", "fraturas", "fraturas_desc"),
        ("Pinos?", "pinos", "pinos_desc"),
        ("Estiramento ou contusão?", "estiramento", "estiramento_desc"),
    ]
    pares = []
    for rotulo, chave, desc in alternativas:
        pares.append((rotulo, dados.get(chave)))
        d = dados.get(desc)
        if d:
            pares.append((f"  ↳ {rotulo} (descrição)", d))
    body += _tabela("Alternativas (descreva se positivo)", pares)
    body += _tabela("Triagem", [("HP", dados.get("hp")), ("HMA", dados.get("hma"))])
    body += _rodape(exame, obs, nm_usuario, nr_conselho, ds_especialidade)
    return _wrap(body)


# ── Prontuário Clínico (Completo) ──────────────────────────────────────────────

def _html_prontuario_clinico_completo(exame, dados, nm_usuario, nr_conselho, ds_especialidade) -> str:
    body, obs = _cabecalho(exame, "Prontuário Clínico (Completo)", dados, nm_usuario, nr_conselho, ds_especialidade)
    body += _tabela("Empresa", [
        ("Razão Social", dados.get("razao_social")), ("CPF", dados.get("cpf_empresa")),
        ("Endereço", dados.get("endereco")), ("CEP", dados.get("cep")),
    ])
    body += _tabela("Trabalhador (complementar)", [
        ("RG", dados.get("rg")), ("Matrícula", dados.get("matricula")),
        ("Data de Admissão", dados.get("dt_admissao")), ("E-mail", dados.get("email")),
        ("Telefone", dados.get("telefone")),
    ])
    body += _tabela("Tipo de Exame", [("Tipo de Exame", dados.get("tipo_exame"))])
    body += _tabela("Fatores de Risco", [
        ("Físicos", dados.get("fisicos")), ("Químicos", dados.get("quimicos")),
        ("Biológicos", dados.get("biologicos")), ("Ergonômicos", dados.get("ergonomicos")),
        ("Mecânicos", dados.get("mecanicos")),
    ])
    body += _tabela("Avaliação Física", [
        ("Altura", dados.get("altura")), ("Peso", dados.get("peso")),
        ("IMC", dados.get("imc")), ("Pressão Arterial", dados.get("pressao")),
    ])
    cond = [
        ("Transporte de cargas pesadas?", "transporte_cargas", "transporte_cargas_desc"),
        ("Atividades com agachamento?", "agachamento", "agachamento_desc"),
        ("Movimentos repetitivos MMSS?", "mov_repetitivos", "mov_repetitivos_desc"),
        ("Postura inadequada?", "postura_inadequada", "postura_inadequada_desc"),
        ("Condições ergonômicas deficientes?", "cond_ergonomicas", "cond_ergonomicas_desc"),
        ("Trabalhava sob estresse?", "estresse", "estresse_desc"),
        ("Exposição a produtos químicos?", "produtos_quimicos", "produtos_quimicos_desc"),
        ("Sentia dores no corpo?", "dores_corpo", "dores_corpo_desc"),
        ("Pratica esportes/atividade física?", "esportes", "esportes_desc"),
        ("Usa instrumentos musicais?", "instrumentos_musicais", "instrumentos_musicais_desc"),
        ("Esforço em atividades residenciais?", "esforco_residencia", "esforco_residencia_desc"),
        ("Remédio controlado ou frequente?", "remedio_frequente", "remedio_frequente_desc"),
    ]
    pares = []
    for rotulo, chave, desc in cond:
        pares.append((rotulo, dados.get(chave)))
        d = dados.get(desc)
        if d:
            pares.append((f"  ↳ {rotulo} (descrição)", d))
    body += _tabela("Condições de Trabalho", pares)
    body += _tabela("Hábitos", [
        ("Trabalho extra ('bico')?", dados.get("trabalho_extra")), ("O que faz?", dados.get("trabalho_extra_desc")),
        ("É fumante?", dados.get("fumante")), ("Consome bebida alcoólica?", dados.get("alcool")),
        ("Faz uso de drogas?", dados.get("drogas")),
    ])
    body += _tabela("Anamnese Ocupacional", [
        ("Derrame", dados.get("ao_derrame")), ("Zumbido", dados.get("ao_zumbido")),
        ("Rinite/Sinusite", dados.get("ao_rinite")), ("Dificuldade de Visão", dados.get("ao_dif_visao")),
        ("Tontura", dados.get("ao_tontura")), ("Ansiedade", dados.get("ao_ansiedade")),
        ("Problemas Cardíacos", dados.get("ao_cardiacos")), ("Pulmonares", dados.get("ao_pulmonares")),
        ("Coluna", dados.get("ao_coluna")),
    ])
    body += _texto("Diagnósticos Clínicos", dados.get("diagnosticos"))
    body += _texto("Riscos Ocupacionais Específicos", dados.get("riscos"))
    body += _texto("Exames e Procedimentos", dados.get("exames"))
    body += _rodape(exame, obs, nm_usuario, nr_conselho, ds_especialidade)
    return _wrap(body)


# ── Dispatcher ─────────────────────────────────────────────────────────────────

def gerar_pdf_prontuario_clinico(exame: "Exame", nm_usuario: str, nr_conselho: str, ds_especialidade: str = "") -> bytes:
    import json
    from weasyprint import HTML

    dados = {}
    if exame.ds_dados:
        try:
            dados = json.loads(exame.ds_dados)
        except (ValueError, TypeError):
            dados = {}

    generators = {
        "ANAMNESE_AUDIOPEDICA": _html_anamnese_audiologica,
        "AVALIACAO_PSICOSSOCIAL": _html_avaliacao_psicossocial,
        "PRONTUARIO_MEDICO": _html_prontuario_medico,
        "QUESTIONARIO_MEDICO": _html_questionario_medico,
        "TESTE_ROMBERG": _html_teste_romberg,
        "PRONTUARIO_CLINICO_COMPLETO": _html_prontuario_clinico_completo,
    }
    gen = generators.get(exame.ds_tipo)
    if not gen:
        raise ValueError(f"Tipo de prontuário não suportado: {exame.ds_tipo}")
    html = gen(exame, dados, nm_usuario, nr_conselho, ds_especialidade)
    return HTML(string=html).write_pdf()