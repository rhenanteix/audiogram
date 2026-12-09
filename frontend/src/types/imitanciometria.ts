export type TipoImitanciometria = 'TIMPANOMETRIA' | 'REFLEXOS_ACUSTICOS';
export type EstadoMedida = 'REALIZADO' | 'NAO_REALIZADO' | 'IMPEDIDO' | 'INCOMPATIVEL' | 'NAO_MENSURAVEL' | 'AUSENTE';
export type Lateralidade = 'OD' | 'OE';

export interface ImitanciometriaMedidaBase {
  ds_tipo_avaliacao: TipoImitanciometria;
  ds_lateralidade: Lateralidade;
  nr_pressao_pico?: number;
  nr_compliance?: number;
  nr_volume_equivalente?: number;
  nr_gradiente?: number;
  ds_classificacao_curva?: string;
  nr_frequencia?: number;
  nr_nivel_db?: number;
  ds_tipo_reflexo?: string;
  ds_estado: EstadoMedida;
  ds_observacoes?: string;
}

export interface ImitanciometriaMedidaCreate extends ImitanciometriaMedidaBase {}

export interface ImitanciometriaMedidaUpdate {
  ds_tipo_avaliacao?: TipoImitanciometria;
  ds_lateralidade?: Lateralidade;
  nr_pressao_pico?: number;
  nr_compliance?: number;
  nr_volume_equivalente?: number;
  nr_gradiente?: number;
  ds_classificacao_curva?: string;
  nr_frequencia?: number;
  nr_nivel_db?: number;
  ds_tipo_reflexo?: string;
  ds_estado?: EstadoMedida;
  ds_observacoes?: string;
}

export interface ImitanciometriaMedidaResponse extends ImitanciometriaMedidaBase {
  id_medida: number;
  id_imitanciometria: number;
  id_tenant: number;
}

export interface ImitanciometriaBase {
  id_equipamento?: number;
  ds_calibracao?: string;
  ds_tipo: TipoImitanciometria;
  ds_condicao_meato_od?: string;
  ds_condicao_meato_oe?: string;
  ds_observacoes?: string;
  id_triagem_relacionada?: number;
  id_exame_relacionado?: number;
}

export interface ImitanciometriaCreate extends ImitanciometriaBase {
  medidas: ImitanciometriaMedidaCreate[];
}

export interface ImitanciometriaUpdate {
  id_equipamento?: number;
  ds_calibracao?: string;
  ds_tipo?: TipoImitanciometria;
  ds_condicao_meato_od?: string;
  ds_condicao_meato_oe?: string;
  ds_observacoes?: string;
  ds_status?: string;
  id_triagem_relacionada?: number;
  id_exame_relacionado?: number;
  medidas?: ImitanciometriaMedidaCreate[];
}

export interface ImitanciometriaCorrecao {
  ds_motivo_correcao: string;
  id_equipamento?: number;
  ds_calibracao?: string;
  ds_tipo?: TipoImitanciometria;
  ds_condicao_meato_od?: string;
  ds_condicao_meato_oe?: string;
  ds_observacoes?: string;
  ds_status?: string;
  id_triagem_relacionada?: number;
  id_exame_relacionado?: number;
  medidas?: ImitanciometriaMedidaCreate[];
}

export interface ImitanciometriaResponse extends ImitanciometriaBase {
  id_imitanciometria: number;
  id_tenant: number;
  id_paciente: number;
  id_usuario: number;
  dt_imitanciometria: string;
  ds_status: string;
  fl_ativo: number;
  dt_criacao: string;
  dt_atualizacao: string;
  id_imitanciometria_original?: number;
  ds_motivo_correcao?: string;
  medidas: ImitanciometriaMedidaResponse[];
}

export interface ImitanciometriaListResponse {
  id_imitanciometria: number;
  id_paciente: number;
  id_usuario: number;
  dt_imitanciometria: string;
  ds_tipo: TipoImitanciometria;
  ds_status: string;
  fl_ativo: number;
  id_equipamento?: number;
  ds_calibracao?: string;
  ds_condicao_meato_od?: string;
  ds_condicao_meato_oe?: string;
  ds_observacoes?: string;
  id_triagem_relacionada?: number;
  id_exame_relacionado?: number;
  medidas?: ImitanciometriaMedidaResponse[];
}