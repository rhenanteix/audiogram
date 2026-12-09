export type TipoTriagem =
  | 'EMISSOES_OTOACUSTICAS'
  | 'REFLEXO_COCLEO_PALPEBRAL'
  | 'COMPORTAMENTO_AUDITIVO_INFANTIL'
  | 'REPETICAO_PALAVRAS'
  | 'TRIAGEM_CLINICA_MANUAL'
  | 'OUTRO';

export type StatusTriagem = 'RASCUNHO' | 'FINALIZADA' | 'CORRIGIDA' | 'ARQUIVADA';

export interface TriagemBase {
  ds_tipo: TipoTriagem;
  ds_motivo?: string;
  ds_procedimento?: string;
  id_equipamento?: number;
  ds_resultado?: string;
  ds_resultado_global?: string;
  ds_observacoes?: string;
  id_exame_relacionado?: number;
  id_encaminhamento_gerado?: number;
}

export interface TriagemCreate extends TriagemBase {}

export interface TriagemUpdate {
  ds_tipo?: TipoTriagem;
  ds_motivo?: string;
  ds_procedimento?: string;
  id_equipamento?: number;
  ds_resultado?: string;
  ds_resultado_global?: string;
  ds_observacoes?: string;
  ds_status?: StatusTriagem;
  id_exame_relacionado?: number;
  id_encaminhamento_gerado?: number;
}

export interface TriagemCorrecao {
  ds_motivo_correcao: string;
  ds_tipo?: TipoTriagem;
  ds_motivo?: string;
  ds_procedimento?: string;
  id_equipamento?: number;
  ds_resultado?: string;
  ds_resultado_global?: string;
  ds_observacoes?: string;
  ds_status?: StatusTriagem;
  id_exame_relacionado?: number;
  id_encaminhamento_gerado?: number;
}

export interface TriagemResponse extends TriagemBase {
  id_triagem: number;
  id_tenant: number;
  id_paciente: number;
  id_usuario: number;
  dt_triagem: string;
  ds_status: StatusTriagem;
  fl_ativo: number;
  dt_criacao: string;
  dt_atualizacao: string;
  id_triagem_original?: number;
  ds_motivo_correcao?: string;
}

export interface TriagemListResponse {
  id_triagem: number;
  id_paciente: number;
  id_usuario: number;
  dt_triagem: string;
  ds_tipo: TipoTriagem;
  ds_resultado_global?: string;
  ds_status: StatusTriagem;
  fl_ativo: number;
}