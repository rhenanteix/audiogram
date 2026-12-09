export type StatusDispositivo =
  | 'PRESCRITO'
  | 'EM_TESTE'
  | 'ENTREGUE'
  | 'AJUSTADO'
  | 'EM_ACOMPANHAMENTO'
  | 'EM_SUSPENSO'
  | 'FINALIZADO'
  | 'DEVOLVIDO'
  | 'CANCELADO'
  | 'ARQUIVADO';

export type TipoOrigemDispositivo =
  | 'EXAME'
  | 'TRIAGEM'
  | 'IMITANCIOMETRIA'
  | 'QUEIXA'
  | 'RETORNO'
  | 'PLANO'
  | 'ENCAMINHAMENTO';

export type TipoAcompanhamentoSubjetivo =
  | 'BENEFICIO_PERCEBIDO'
  | 'DIFICULDADE_RELATADA'
  | 'CONFORTO'
  | 'USO_DIARIO'
  | 'QUALIDADE_COMUNICACAO'
  | 'AMBIENTE_RUIDO'
  | 'TOLERANCIA_DISPOSITIVO'
  | 'SATISFACAO'
  | 'QUEIXA_OBSERVACAO'
  | 'RETORNO_SOLICITADO';

export type StatusRevisao =
  | 'AGENDADA'
  | 'CONFIRMADA'
  | 'REALIZADA'
  | 'CANCELADA'
  | 'NAO_COMPARECEU'
  | 'REAGENDADA';

export type Lateralidade = 'OD' | 'OE' | 'BINAURAL';

// ── DispositivoAuditivo ──────────────────────────────────────────────────────

export interface DispositivoBase {
  ds_fabricante?: string;
  ds_modelo?: string;
  ds_tipo?: string;
  ds_lateralidade?: Lateralidade;
  ds_numero_serie?: string;
  ds_identificador_interno?: string;
  ds_estilo_tecnologia?: string;
  ds_canal_configuracao?: string;
  dt_prescricao?: string | null;
  dt_entrega?: string | null;
  dt_inicio_uso?: string | null;
  ds_status?: StatusDispositivo;
  ds_observacoes?: string;
  ds_tipo_origem?: TipoOrigemDispositivo;
  id_origem?: number | null;
}

export interface DispositivoCreate extends DispositivoBase {}

export interface DispositivoUpdate {
  ds_fabricante?: string;
  ds_modelo?: string;
  ds_tipo?: string;
  ds_lateralidade?: Lateralidade;
  ds_numero_serie?: string;
  ds_identificador_interno?: string;
  ds_estilo_tecnologia?: string;
  ds_canal_configuracao?: string;
  dt_prescricao?: string | null;
  dt_entrega?: string | null;
  dt_inicio_uso?: string | null;
  ds_status?: StatusDispositivo;
  ds_observacoes?: string;
  ds_tipo_origem?: TipoOrigemDispositivo;
  id_origem?: number | null;
}

export interface DispositivoStatusUpdate {
  ds_status: StatusDispositivo;
  ds_observacao?: string;
}

export interface DispositivoResponse extends DispositivoBase {
  id_dispositivo: number;
  id_tenant: number;
  id_paciente: number;
  id_usuario: number;
  dt_prescricao: string | null;
  dt_entrega: string | null;
  dt_inicio_uso: string | null;
  ds_status: StatusDispositivo;
  fl_ativo: number;
  dt_criacao: string;
  dt_atualizacao: string;
}

export interface DispositivoListResponse {
  id_dispositivo: number;
  id_paciente: number;
  id_usuario: number;
  dt_criacao: string;
  ds_fabricante: string | null;
  ds_modelo: string | null;
  ds_tipo: string | null;
  ds_status: StatusDispositivo;
  fl_ativo: number;
}

export interface HistoricoStatusDispositivoResponse {
  id_historico: number;
  id_dispositivo: number;
  id_tenant: number;
  id_usuario: number;
  dt_mudanca: string;
  ds_status_anterior: string | null;
  ds_status_novo: string;
  ds_observacao: string | null;
}

// ── RegistroAdaptacao ────────────────────────────────────────────────────────

export interface AdaptacaoBase {
  ds_procedimento?: string;
  ds_configuracao_utilizada?: string;
  ds_ouvido_direito?: string;
  ds_ouvido_esquerdo?: string;
  ds_orientacao_entregue?: string;
  ds_experiencia_inicial?: string;
  ds_status?: string;
  ds_observacoes?: string;
  ds_tipo_origem?: TipoOrigemDispositivo;
  id_origem?: number | null;
}

export interface AdaptacaoCreate extends AdaptacaoBase {
  id_dispositivo: number;
}

export interface AdaptacaoUpdate {
  ds_procedimento?: string;
  ds_configuracao_utilizada?: string;
  ds_ouvido_direito?: string;
  ds_ouvido_esquerdo?: string;
  ds_orientacao_entregue?: string;
  ds_experiencia_inicial?: string;
  ds_status?: string;
  ds_observacoes?: string;
  ds_tipo_origem?: TipoOrigemDispositivo;
  id_origem?: number | null;
}

export interface AdaptacaoResponse extends AdaptacaoBase {
  id_adaptacao: number;
  id_tenant: number;
  id_paciente: number;
  id_dispositivo: number;
  id_usuario: number;
  dt_adaptacao: string;
  ds_status: string;
  fl_ativo: number;
  dt_criacao: string;
  dt_atualizacao: string;
}

// ── AjusteDispositivo ────────────────────────────────────────────────────────

export interface AjusteBase {
  ds_motivo?: string;
  ds_contexto?: string;
  ds_orelha?: Lateralidade;
  ds_alteracao_realizada?: string;
  ds_resultado_observado?: string;
  ds_orientacao_fornecida?: string;
  dt_proximo_acompanhamento?: string | null;
  ds_status?: string;
  ds_observacoes?: string;
}

export interface AjusteCreate extends AjusteBase {
  id_dispositivo: number;
}

export interface AjusteUpdate {
  ds_motivo?: string;
  ds_contexto?: string;
  ds_orelha?: Lateralidade;
  ds_alteracao_realizada?: string;
  ds_resultado_observado?: string;
  ds_orientacao_fornecida?: string;
  dt_proximo_acompanhamento?: string | null;
  ds_status?: string;
  ds_observacoes?: string;
}

export interface AjusteResponse extends AjusteBase {
  id_ajuste: number;
  id_tenant: number;
  id_paciente: number;
  id_dispositivo: number;
  id_usuario: number;
  dt_ajuste: string;
  ds_status: string;
  fl_ativo: number;
  dt_criacao: string;
  dt_atualizacao: string;
}

// ── DevolucaoDispositivo ─────────────────────────────────────────────────────

export interface DevolucaoBase {
  ds_motivo?: string;
  ds_pessoa_recebeu?: string;
  ds_estado_dispositivo?: string;
  ds_condicao_observada?: string;
  ds_destino_registrado?: string;
  ds_status?: string;
  ds_observacoes?: string;
}

export interface DevolucaoCreate extends DevolucaoBase {
  id_dispositivo: number;
}

export interface DevolucaoUpdate {
  ds_motivo?: string;
  ds_pessoa_recebeu?: string;
  ds_estado_dispositivo?: string;
  ds_condicao_observada?: string;
  ds_destino_registrado?: string;
  ds_status?: string;
  ds_observacoes?: string;
}

export interface DevolucaoResponse extends DevolucaoBase {
  id_devolucao: number;
  id_tenant: number;
  id_paciente: number;
  id_dispositivo: number;
  id_usuario: number;
  dt_devolucao: string;
  ds_status: string;
  fl_ativo: number;
  dt_criacao: string;
  dt_atualizacao: string;
}

// ── AcompanhamentoSubjetivo ──────────────────────────────────────────────────

export interface AcompanhamentoSubjetivoBase {
  id_dispositivo?: number | null;
  ds_tipo: TipoAcompanhamentoSubjetivo;
  ds_resposta?: string;
  ds_status?: string;
  ds_observacoes?: string;
}

export interface AcompanhamentoSubjetivoCreate extends AcompanhamentoSubjetivoBase {}

export interface AcompanhamentoSubjetivoUpdate {
  ds_resposta?: string;
  ds_status?: string;
  ds_observacoes?: string;
}

export interface AcompanhamentoSubjetivoResponse extends AcompanhamentoSubjetivoBase {
  id_acompanhamento: number;
  id_tenant: number;
  id_paciente: number;
  id_usuario: number;
  dt_acompanhamento: string;
  ds_tipo: TipoAcompanhamentoSubjetivo;
  ds_status: string;
  fl_ativo: number;
  dt_criacao: string;
  dt_atualizacao: string;
}

// ── Questionario ─────────────────────────────────────────────────────────────

export interface QuestionarioBase {
  nm_questionario: string;
  ds_versao?: string | null;
  ds_escala?: string | null;
  ds_instrucoes?: string | null;
}

export interface QuestionarioCreate extends QuestionarioBase {}

export interface QuestionarioUpdate {
  nm_questionario?: string;
  ds_versao?: string | null;
  ds_escala?: string | null;
  ds_instrucoes?: string | null;
}

export interface QuestionarioResponse extends QuestionarioBase {
  id_questionario: number;
  id_tenant: number;
  id_usuario: number;
  fl_ativo: number;
  dt_criacao: string;
}

// ── AplicacaoQuestionario ────────────────────────────────────────────────────

export interface AplicacaoQuestionarioBase {
  id_dispositivo?: number | null;
  id_questionario?: number | null;
  ds_status?: string;
  ds_observacoes?: string;
}

export interface AplicacaoQuestionarioCreate extends AplicacaoQuestionarioBase {}

export interface AplicacaoQuestionarioUpdate {
  ds_status?: string;
  ds_observacoes?: string;
}

export interface AplicacaoQuestionarioResponse extends AplicacaoQuestionarioBase {
  id_aplicacao: number;
  id_tenant: number;
  id_paciente: number;
  id_questionario: number | null;
  id_dispositivo: number | null;
  id_usuario: number;
  dt_aplicacao: string;
  ds_status: string;
  fl_ativo: number;
  dt_criacao: string;
}

// ── RespostaQuestionario ─────────────────────────────────────────────────────

export interface RespostaQuestionarioBase {
  ds_pergunta: string;
  ds_resposta?: string | null;
  nr_valor_numerico?: number | null;
  ds_observacao?: string | null;
}

export interface RespostaQuestionarioCreate extends RespostaQuestionarioBase {}

export interface RespostaQuestionarioResponse extends RespostaQuestionarioBase {
  id_resposta: number;
  id_aplicacao: number;
  id_tenant: number;
  dt_criacao: string;
}

// ── RevisaoAcompanhamento ────────────────────────────────────────────────────

export interface RevisaoBase {
  id_dispositivo?: number | null;
  dt_prevista: string;
  ds_motivo?: string | null;
  ds_origem_solicitacao?: string | null;
  ds_status?: StatusRevisao;
  ds_observacoes?: string | null;
  ds_registro_correspondente?: string | null;
}

export interface RevisaoCreate extends RevisaoBase {}

export interface RevisaoUpdate {
  id_dispositivo?: number | null;
  dt_prevista?: string;
  dt_realizada?: string | null;
  ds_motivo?: string | null;
  ds_origem_solicitacao?: string | null;
  ds_status?: StatusRevisao;
  ds_observacoes?: string | null;
  ds_registro_correspondente?: string | null;
}

export interface RevisaoResponse extends RevisaoBase {
  id_revisao: number;
  id_tenant: number;
  id_paciente: number;
  id_dispositivo: number | null;
  id_usuario: number;
  dt_prevista: string;
  dt_realizada: string | null;
  ds_status: StatusRevisao;
  fl_ativo: number;
  dt_criacao: string;
  dt_atualizacao: string;
}

// ── Timeline extendida ───────────────────────────────────────────────────────

export type TipoEventoTimelineExt =
  | 'EXAME'
  | 'LAUDO'
  | 'QUEIXA'
  | 'RETORNO'
  | 'ENCAMINHAMENTO'
  | 'PLANO'
  | 'TRIAGEM'
  | 'IMITANCIOMETRIA'
  | 'DISPOSITIVO'
  | 'ADAPTACAO'
  | 'ENTREGA'
  | 'AJUSTE'
  | 'DEVOLUCAO'
  | 'ACOMPANHAMENTO_SUBJETIVO'
  | 'QUESTIONARIO'
  | 'REVISAO';
