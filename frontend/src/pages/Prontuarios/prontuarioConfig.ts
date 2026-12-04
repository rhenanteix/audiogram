import type { TipoProntuario } from '@/api/prontuarioService'

export type FieldType = 'text' | 'number' | 'date' | 'select' | 'radio' | 'textarea'

export interface FieldDef {
  name: string
  label: string
  type: FieldType
  options?: string[]
  required?: boolean
  span?: number
  placeholder?: string
}

export interface SectionDef {
  title: string
  fields: FieldDef[]
}

export interface ProntuarioConfig {
  tipo: TipoProntuario
  titulo: string
  sections: SectionDef[]
  buildDados?: (v: Record<string, unknown>) => Record<string, unknown>
}

// ── helpers ───────────────────────────────────────────────────────────────────

const t = (name: string, label: string, span = 8, placeholder?: string): FieldDef => ({
  name,
  label,
  type: 'text',
  span,
  placeholder,
})
const n = (name: string, label: string, span = 6): FieldDef => ({ name, label, type: 'number', span })
const ta = (name: string, label: string): FieldDef => ({ name, label, type: 'textarea', span: 24 })
const sel = (name: string, label: string, options: string[], span = 8): FieldDef => ({
  name,
  label,
  type: 'select',
  options,
  span,
})
const radio = (name: string, label: string, options: string[] = ['Sim', 'Não'], span = 8): FieldDef => ({
  name,
  label,
  type: 'radio',
  options,
  span,
})

const SIMNAONAOSEI = ['Sim', 'Não', 'Não sei']
const FREQUENCIA = ['Nunca', 'Raramente', 'Com frequência', 'Sempre']

// ── configs ───────────────────────────────────────────────────────────────────

const PRONTUARIO_CLINICO: ProntuarioConfig = {
  tipo: 'PRONTUARIO_CLINICO',
  titulo: 'Prontuário Clínico',
  sections: [
    {
      title: 'Avaliação Física',
      fields: [t('altura', 'Altura', 6, '1.75'), t('peso', 'Peso', 6, '80'), t('imc', 'IMC', 6, '26.1'), t('pressao', 'Pressão Arterial', 6, '120/80')],
    },
    {
      title: 'Anamnese Dirigida',
      fields: [
        radio('tabagismo', 'Tabagismo'),
        radio('diabetes', 'Diabetes'),
        radio('vertigens', 'Vertigens'),
        radio('pat_digestivas', 'Pat. Digestivas'),
        radio('varizes', 'Varizes'),
        radio('pat_art', 'Pat. Articulares'),
        radio('hemorroidas', 'Hemorróidas'),
        radio('has', 'HAS'),
        radio('alteracao_coluna', 'Alteração Coluna'),
        radio('hernia', 'Hérnia'),
        radio('alergias', 'Alergias'),
        radio('etilismo', 'Etilismo'),
        radio('cefaleia', 'Cefaléia'),
        radio('epilepsia', 'Epilepsia'),
        radio('edema_mmii', 'Edema MMII'),
        radio('outros_sist', 'Outros Sist.'),
        radio('medicamentos', 'Faz uso de Medicamentos'),
        radio('gestacoes', 'Gestações e Partos'),
      ],
    },
    { title: 'Observações', fields: [ta('observacoes', 'Observações')] },
  ],
  buildDados: (v) => ({
    avaliacao_fisica: { altura: v.altura, peso: v.peso, imc: v.imc, pressao: v.pressao },
    ...Object.fromEntries(
      ['tabagismo', 'diabetes', 'vertigens', 'pat_digestivas', 'varizes', 'pat_art', 'hemorroidas', 'has', 'alteracao_coluna', 'hernia', 'alergias', 'etilismo', 'cefaleia', 'epilepsia', 'edema_mmii', 'outros_sist', 'medicamentos', 'gestacoes'].map((k) => [k, v[k] ?? null]),
    ),
    observacoes: v.observacoes ?? '',
  }),
}

const ANAMNESE_AUDIOPEDICA: ProntuarioConfig = {
  tipo: 'ANAMNESE_AUDIOPEDICA',
  titulo: 'Anamnese Audiológica',
  sections: [
    {
      title: 'Empresa',
      fields: [t('razao_social', 'Razão Social', 12), t('cpf_empresa', 'CPF', 12)],
    },
    {
      title: 'Histórico de Saúde Auditiva',
      fields: [
        radio('exame_audiometria', 'Já realizou exame de audiometria?'),
        sel('ultima_vez', 'Última vez', ['Menos de 1 ano', 'Entre 1 e 2 anos', 'Mais de 2 anos']),
        sel('grau_perda', 'Grau da perda', ['Leve', 'Moderada', 'Severa', 'Profunda']),
        radio('aparelho_auditivo', 'Usa aparelho auditivo?'),
        radio('tratamento_audicao', 'Tratamentos relacionados à audição?', ['Sim, medicamentoso', 'Sim, cirúrgico', 'Não']),
        radio('perda_diagnosticada', 'Perda auditiva diagnosticada?'),
      ],
    },
    {
      title: 'Histórico Familiar',
      fields: [
        radio('familia_perda', 'Alguém na família possui perda auditiva?'),
        radio('dif_silencioso', 'Dificuldade em ambientes silenciosos?'),
        radio('dif_ruidoso', 'Dificuldade em ambientes ruidosos?'),
        radio('tontura', 'Episódios de tontura/vertigem?'),
        radio('secrecao_ouvido', 'Secreção no ouvido?'),
        radio('zumbido', 'Tem zumbido?'),
      ],
    },
    {
      title: 'Exposição Ocupacional a Ruído',
      fields: [
        radio('ambiente_ruido', 'Trabalha em ambiente com ruído?'),
        sel('intensidade_ruido', 'Intensidade do ruído', ['Alta', 'Média', 'Baixa']),
        radio('epi_disponibiliza', 'Empresa disponibiliza EPI auditivo?'),
        radio('utiliza_epi', 'Utiliza EPI?'),
        radio('zumbido_apos_jornada', 'Zumbido após a jornada?'),
      ],
    },
    {
      title: 'Exposição a Outros Fatores de Risco',
      fields: [
        radio('substancias_quimicas', 'Contato com substâncias químicas?'),
        radio('lazer_ruido', 'Lazer com ruído elevado?'),
        radio('equipamentos_casa', 'Usa serra/esmeril/etc. fora do trabalho?'),
        radio('veiculos', 'Anda em veículos com sons elevados?'),
        radio('estouro_explosao', 'Exposição a estouro/explosão?'),
        radio('perfuracao_timp', 'Já teve perfuração timpânica?'),
      ],
    },
    { title: 'Observações', fields: [ta('observacoes', 'Observações')] },
  ],
}

const AVALIACAO_PSICOSSOCIAL: ProntuarioConfig = {
  tipo: 'AVALIACAO_PSICOSSOCIAL',
  titulo: 'Avaliação Psicossocial',
  sections: [
    {
      title: 'Antecedentes Pessoais',
      fields: [
        radio('antecedente_psiquiatrico', 'Antecedente psiquiátrico?', SIMNAONAOSEI),
        radio('familiares_psiquiatricos', 'Familiares com antecedentes psiquiátricos?', SIMNAONAOSEI),
        radio('convulsões', 'Já teve convulsões?', SIMNAONAOSEI),
        radio('alcool', 'Faz uso de bebidas alcoólicas?', SIMNAONAOSEI),
        sel('frequencia_alcool', 'Frequência (álcool)', ['Até 02 vezes/semana', '03 vezes ou mais/semana', 'Todos os dias']),
        radio('drogas', 'Faz ou fez uso de drogas?', SIMNAONAOSEI),
        t('quais_drogas', 'Quais drogas?', 12),
        radio('medicamentos', 'Faz uso de medicamento?', SIMNAONAOSEI),
        t('quais_medicamentos', 'Qual(is)?', 12),
        sel('frequencia_medicamentos', 'Frequência (medicamento)', ['Uso contínuo', 'Eventual', 'Uma vez por mês']),
      ],
    },
    {
      title: 'Percepções',
      fields: [
        radio('ouvir_vozes', 'Ouve vozes de pessoas ausentes?', FREQUENCIA),
        radio('enxergar_vultos', 'Enxerga vultos/visões?', FREQUENCIA),
        radio('perseguido', 'Sente-se perseguido?', FREQUENCIA),
        radio('obrigado_agir', 'Sente-se obrigado a agir contra a vontade?', FREQUENCIA),
        radio('compulsivo', 'Comportamento compulsivo sem controle?', FREQUENCIA),
        radio('tristeza', 'Sentimento de tristeza/desânimo?', FREQUENCIA),
        radio('crises_choro', 'Crises de choro?', FREQUENCIA),
        radio('abandono', 'Sentimento de abandono?', FREQUENCIA),
        radio('insonia', 'Insônia ou sono interrompido?', FREQUENCIA),
        radio('duvidas_capacidade', 'Dúvidas sobre a própria capacidade?', FREQUENCIA),
      ],
    },
    {
      title: 'Sintomas Cognitivos',
      fields: [
        radio('falta_apetite', 'Falta ou excesso de apetite?', FREQUENCIA),
        radio('isolar', 'Vontade de isolar-se?', FREQUENCIA),
        radio('mau_humor', 'Mau-humor ou irritação?', FREQUENCIA),
        radio('cansaco', 'Cansaço com facilidade?', FREQUENCIA),
        radio('agressividade', 'Agressividade?', FREQUENCIA),
        radio('desejo_morrer', 'Desejo de morrer ou se matar?', FREQUENCIA),
        radio('preocupacoes', 'Preocupações permanentes?', FREQUENCIA),
        radio('agitacao', 'Agitação?', FREQUENCIA),
        radio('medo_altura', 'Medo de altura?', FREQUENCIA),
        radio('medo_fechados', 'Medo de espaços fechados?', FREQUENCIA),
        radio('medo_escuro', 'Medo de escuro?', FREQUENCIA),
        radio('outros_medos', 'Possui outros medos?'),
        t('quais_medos', 'Quais?', 12),
      ],
    },
    {
      title: 'Preenchimento Médico',
      fields: [
        radio('localiza_tempo', 'Localiza-se no tempo e espaço?'),
        radio('alteracao_fala', 'Alteração na fala?'),
        radio('gesticulacao_normal', 'Gesticulação/mímica facial normais?'),
      ],
    },
    { title: 'Observações', fields: [ta('observacoes', 'Observações')] },
  ],
}

const PRONTUARIO_MEDICO: ProntuarioConfig = {
  tipo: 'PRONTUARIO_MEDICO',
  titulo: 'Prontuário Médico',
  sections: [
    {
      title: 'Triagem',
      fields: [t('peso', 'Peso', 6), t('altura', 'Altura', 6), t('pa', 'P.A.', 6), t('pul', 'Pul.', 6)],
    },
    {
      title: 'Acuidade Visual',
      fields: [t('od', 'Olho Direito', 12), t('oe', 'Olho Esquerdo', 12)],
    },
    {
      title: 'Preenchimento Médico',
      fields: [
        t('cabeca_pescoco', 'Cabeça/Pescoço', 12),
        t('torax', 'Tórax', 12),
        t('abdomen', 'Abdômen', 12),
        t('membros_superiores', 'Membros Superiores', 12),
        t('membros_inferiores', 'Membros Inferiores', 12),
        t('coluna', 'Coluna', 12),
        t('outros_dados', 'Outros dados', 12),
      ],
    },
    {
      title: 'Patologias Encontradas',
      fields: [
        radio('pat_angiologicos', 'Angiológicos', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_cardiovascular', 'Cardiovascular', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_dermatologicos', 'Dermatológicos', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_emocionais', 'Emocionais', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_endocrinologicos', 'Endocrinológicas', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_gastrointestinais', 'Gastrointestinais', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_gineco', 'Gineco/Obstétricas', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_hematologicos', 'Hematológicas', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_has', 'Hipertensão Arterial', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_imunologicos', 'Imunológicas', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_neoplasias', 'Neoplasias', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_reumatologicos', 'Reumatológicas', ['Não', 'Em/TTO', 'Encam.']),
        radio('pat_urologicos', 'Urológicas', ['Não', 'Em/TTO', 'Encam.']),
      ],
    },
    {
      title: 'Hipótese de Doença Ocupacional',
      fields: [
        radio('hip_mus_ligamentar', 'Mus. Ligamentar'),
        radio('hip_dermatologicas', 'Dermatológicas'),
        radio('hip_intoxicacoes', 'Intoxicações Químicas'),
        radio('hip_ind_ruidos', 'Ind. por ruídos'),
        radio('hip_pulmonares', 'Pulmonares'),
        radio('hip_coluna', 'Coluna'),
      ],
    },
    { title: 'Diagnósticos Clínicos', fields: [ta('diagnosticos', 'Diagnósticos')] },
    { title: 'Riscos Ocupacionais Específicos', fields: [ta('riscos', 'Riscos')] },
    { title: 'Exames e Procedimentos', fields: [ta('exames', 'Exames')] },
    { title: 'Observações', fields: [ta('observacoes', 'Observações')] },
  ],
}

const QUESTIONARIO_MEDICO: ProntuarioConfig = {
  tipo: 'QUESTIONARIO_MEDICO',
  titulo: 'Questionário Médico',
  sections: [
    {
      title: 'Tipo de Exame',
      fields: [t('tipo_exame', 'Tipo de Exame', 12)],
    },
    {
      title: 'Triagem',
      fields: [t('peso', 'Peso', 6), t('pa', 'P.A.', 6), t('pul', 'Pul.', 6), t('altura', 'Altura', 6)],
    },
    {
      title: 'Alternativas (descreva se positivo)',
      fields: [
        radio('restricao_peso', 'Restrição para levantamento de peso'),
        t('restricao_peso_desc', '  Descreva', 12),
        radio('doenca_coracao', 'Doença do coração'),
        t('doenca_coracao_desc', '  Descreva', 12),
        radio('hernia', 'Hérnia'),
        t('hernia_desc', '  Descreva', 12),
        radio('doenca_rins', 'Doença dos rins'),
        t('doenca_rins_desc', '  Descreva', 12),
        radio('dor_urinar', 'Dor para urinar'),
        t('dor_urinar_desc', '  Descreva', 12),
        radio('dor_ouvido', 'Dor de ouvido'),
        t('dor_ouvido_desc', '  Descreva', 12),
        radio('dor_cabeca', 'Dor de cabeça'),
        t('dor_cabeca_desc', '  Descreva', 12),
        radio('dor_costas', 'Dor nas costas'),
        t('dor_costas_desc', '  Descreva', 12),
        radio('dor_juntas', 'Dor nas juntas'),
        t('dor_juntas_desc', '  Descreva', 12),
        radio('doencas_pele', 'Doenças de pele'),
        t('doencas_pele_desc', '  Descreva', 12),
        radio('problemas_estomago', 'Problemas de estômago'),
        t('problemas_estomago_desc', '  Descreva', 12),
        radio('epilepsia', 'Epilepsia'),
        t('epilepsia_desc', '  Descreva', 12),
        radio('covid', 'Teve COVID-19'),
        t('covid_desc', '  Descreva', 12),
        radio('deficiencia_fisica', 'Possui deficiência física'),
        t('deficiencia_fisica_desc', '  Descreva', 12),
        radio('deficiencia_visual', 'Deficiência visual'),
        t('deficiencia_visual_desc', '  Descreva', 12),
        radio('deficiencia_auditiva', 'Deficiência auditiva'),
        t('deficiencia_auditiva_desc', '  Descreva', 12),
        radio('remedios_controlados', 'Faz uso de remédios controlados'),
        t('remedios_controlados_desc', '  Descreva', 12),
        radio('alergia_medicamentos', 'Alergia a medicamentos'),
        t('alergia_medicamentos_desc', '  Descreva', 12),
        radio('acidente_trabalho', 'Teve acidente de trabalho'),
        t('acidente_trabalho_desc', '  Descreva', 12),
        radio('cirurgias', 'Cirurgias'),
        t('cirurgias_desc', '  Descreva', 12),
        radio('outros', 'Outros'),
        t('outros_desc', '  Descreva', 12),
      ],
    },
    {
      title: 'Antecedentes Familiares',
      fields: [
        radio('af_tuberculose', 'Tuberculose'),
        radio('af_asma', 'Asma'),
        radio('af_cancer', 'Câncer'),
        radio('af_reumatismo', 'Reumatismo'),
        radio('af_diabetes', 'Diabetes'),
        radio('af_pressao', 'Pressão Alta'),
        radio('af_infarto', 'Infarto'),
      ],
    },
    {
      title: 'Hábitos de Vida',
      fields: [
        radio('fuma', 'Fuma?'),
        radio('bebida', 'Consome bebida alcoólica?'),
        radio('atividade_fisica', 'Pratica atividade física?'),
        t('quais_atividade', 'Quais?', 12),
        radio('drogas', 'Já consumiu drogas?'),
      ],
    },
    {
      title: 'Gênero Feminino',
      fields: [
        radio('genero_feminino', 'Você é do gênero feminino?'),
        radio('amamentando', 'Está amamentando?'),
        radio('gravida', 'Está grávida?'),
        { name: 'ultima_menstruacao', label: 'Data da última menstruação', type: 'date', span: 8 },
      ],
    },
    { title: 'Observações', fields: [ta('observacoes', 'Observações')] },
  ],
}

const TESTE_ROMBERG: ProntuarioConfig = {
  tipo: 'TESTE_ROMBERG',
  titulo: 'Teste de Romberg',
  sections: [
    {
      title: 'Tipo de Exame',
      fields: [t('tipo_exame', 'Tipo de Exame', 12)],
    },
    {
      title: 'Avaliação Física',
      fields: [t('altura', 'Altura', 6), t('peso', 'Peso', 6)],
    },
    {
      title: 'Alternativas (descreva se positivo)',
      fields: [
        radio('pega_peso', 'Pega peso diariamente?'),
        t('pega_peso_desc', '  Se sim, quanto?', 12),
        radio('remedios_controlados', 'Faz uso de remédios controlados?'),
        t('remedios_controlados_desc', '  Descreva', 12),
        radio('acidente_trabalho', 'Teve acidente de trabalho?'),
        t('acidente_trabalho_desc', '  Qual / afastamento / sequelas', 12),
        radio('cirurgia', 'Cirurgia?'),
        t('cirurgia_desc', '  Se sim, onde?', 12),
        radio('fraturas', 'Fraturas?'),
        t('fraturas_desc', '  Em qual local?', 12),
        radio('pinos', 'Pinos?'),
        t('pinos_desc', '  Aonde?', 12),
        radio('estiramento', 'Estiramento ou contusão?'),
        t('estiramento_desc', '  Descreva', 12),
      ],
    },
    {
      title: 'Triagem',
      fields: [t('hp', 'HP', 12), t('hma', 'HMA', 12)],
    },
    { title: 'Observações', fields: [ta('observacoes', 'Observações')] },
  ],
}

const PRONTUARIO_CLINICO_COMPLETO: ProntuarioConfig = {
  tipo: 'PRONTUARIO_CLINICO_COMPLETO',
  titulo: 'Prontuário Clínico (Completo)',
  sections: [
    {
      title: 'Empresa',
      fields: [t('razao_social', 'Razão Social', 12), t('cpf_empresa', 'CPF', 12), t('endereco', 'Endereço', 16), t('cep', 'CEP', 8)],
    },
    {
      title: 'Trabalhador (complementar)',
      fields: [
        t('rg', 'RG', 8),
        n('matricula', 'Matrícula', 8),
        { name: 'dt_admissao', label: 'Data de Admissão', type: 'date', span: 8 },
        t('email', 'E-mail', 12),
        t('telefone', 'Telefone', 12),
      ],
    },
    { title: 'Tipo de Exame', fields: [t('tipo_exame', 'Tipo de Exame', 12)] },
    {
      title: 'Fatores de Risco',
      fields: [
        radio('fisicos', 'Físicos', ['Ausência de Risco', 'Presente']),
        radio('quimicos', 'Químicos', ['Ausência de Risco', 'Presente']),
        radio('biologicos', 'Biológicos', ['Ausência de Risco', 'Presente']),
        radio('ergonomicos', 'Ergonômicos', ['Ausência de Risco', 'Presente']),
        radio('mecanicos', 'Mecânicos', ['Ausência de Risco', 'Presente']),
      ],
    },
    {
      title: 'Avaliação Física',
      fields: [t('altura', 'Altura', 6), t('peso', 'Peso', 6), t('imc', 'IMC', 6), t('pressao', 'Pressão Arterial', 6)],
    },
    {
      title: 'Condições de Trabalho',
      fields: [
        radio('transporte_cargas', 'Transporte de cargas pesadas?'),
        t('transporte_cargas_desc', '  Descreva', 12),
        radio('agachamento', 'Atividades com agachamento?'),
        t('agachamento_desc', '  Descreva', 12),
        radio('mov_repetitivos', 'Movimentos repetitivos MMSS?'),
        t('mov_repetitivos_desc', '  Descreva', 12),
        radio('postura_inadequada', 'Postura inadequada?'),
        t('postura_inadequada_desc', '  Descreva', 12),
        radio('cond_ergonomicas', 'Condições ergonômicas deficientes?'),
        t('cond_ergonomicas_desc', '  Descreva', 12),
        radio('estresse', 'Trabalhava sob estresse?'),
        t('estresse_desc', '  Descreva', 12),
        radio('produtos_quimicos', 'Exposição a produtos químicos?'),
        t('produtos_quimicos_desc', '  Quais?', 12),
        radio('dores_corpo', 'Sentia dores no corpo?'),
        t('dores_corpo_desc', '  Quais?', 12),
        radio('esportes', 'Pratica esportes/atividade física?'),
        t('esportes_desc', '  Quais e frequência?', 12),
        radio('instrumentos_musicais', 'Usa instrumentos musicais?'),
        t('instrumentos_musicais_desc', '  Quais e frequência?', 12),
        radio('esforco_residencia', 'Esforço em atividades residenciais?'),
        t('esforco_residencia_desc', '  Quais?', 12),
        radio('remedio_frequente', 'Remédio controlado ou frequente?'),
        t('remedio_frequente_desc', '  Quais?', 12),
      ],
    },
    {
      title: 'Hábitos',
      fields: [
        radio('trabalho_extra', 'Trabalho extra ("bico")?'),
        t('trabalho_extra_desc', '  O que faz?', 12),
        radio('fumante', 'É fumante?', ['Sim', 'Não', 'Ex usuário']),
        radio('alcool', 'Consome bebida alcoólica?', ['Sim', 'Não', 'Ex usuário']),
        radio('drogas', 'Faz uso de drogas?', ['Sim', 'Não', 'Ex usuário']),
      ],
    },
    {
      title: 'Anamnese Ocupacional',
      fields: [
        radio('ao_derrame', 'Derrame'),
        radio('ao_zumbido', 'Zumbido'),
        radio('ao_rinite', 'Rinite/Sinusite'),
        radio('ao_dif_visao', 'Dificuldade de Visão'),
        radio('ao_tontura', 'Tontura'),
        radio('ao_ansiedade', 'Ansiedade'),
        radio('ao_cardiacos', 'Problemas Cardíacos'),
        radio('ao_pulmonares', 'Pulmonares'),
        radio('ao_coluna', 'Coluna'),
      ],
    },
    { title: 'Diagnósticos Clínicos', fields: [ta('diagnosticos', 'Diagnósticos')] },
    { title: 'Riscos Ocupacionais Específicos', fields: [ta('riscos', 'Riscos')] },
    { title: 'Exames e Procedimentos', fields: [ta('exames', 'Exames')] },
    { title: 'Observações', fields: [ta('observacoes', 'Observações')] },
  ],
}

export const PRONTUARIO_CONFIGS: Record<string, ProntuarioConfig> = {
  PRONTUARIO_CLINICO,
  ANAMNESE_AUDIOPEDICA,
  AVALIACAO_PSICOSSOCIAL,
  PRONTUARIO_MEDICO,
  QUESTIONARIO_MEDICO,
  TESTE_ROMBERG,
  PRONTUARIO_CLINICO_COMPLETO,
}

export function defaultBuildDados(v: Record<string, unknown>): Record<string, unknown> {
  return { ...v }
}