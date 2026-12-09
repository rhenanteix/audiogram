import api from './client'

// ── Types ────────────────────────────────────────────────────────────────────

export interface PacienteResponse {
  id_paciente: number
  id_tenant: number
  nm_paciente: string
  dt_nascimento: string | null
  ds_sexo: string | null
  ds_documento: string | null
  ds_email: string | null
  ds_telefone: string | null
  ds_endereco: string | null
  ds_observacoes: string | null
  fl_ativo: number
  nr_exames: number
  dt_criacao: string
}

export interface PacienteGerencialResponse {
  total: number
  items: PacienteResponse[]
}

export interface PacienteCreate {
  nm_paciente: string
  dt_nascimento?: string | null
  ds_sexo?: 'M' | 'F' | 'O' | null
  ds_documento?: string | null
  ds_email?: string | null
  ds_telefone?: string | null
  ds_endereco?: string | null
  ds_observacoes?: string | null
}

export interface PacienteUpdate {
  nm_paciente?: string
  dt_nascimento?: string | null
  ds_sexo?: 'M' | 'F' | 'O' | null
  ds_documento?: string | null
  ds_email?: string | null
  ds_telefone?: string | null
  ds_endereco?: string | null
  ds_observacoes?: string | null
}

// ── Queixa ───────────────────────────────────────────────────────────────────

export interface QueixaResponse {
  id_queixa: number
  id_tenant: number
  id_paciente: number
  id_usuario: number
  dt_queixa: string
  ds_queixa: string
  fl_ativo: number
  dt_criacao: string
  dt_atualizacao: string
}

export interface QueixaCreate {
  ds_queixa: string
}

// ── Retorno ──────────────────────────────────────────────────────────────────

export interface RetornoResponse {
  id_retorno: number
  id_tenant: number
  id_paciente: number
  id_usuario: number
  dt_retorno: string
  ds_retorno: string
  id_exame_origem: number | null
  fl_ativo: number
  dt_criacao: string
  dt_atualizacao: string
}

export interface RetornoCreate {
  ds_retorno: string
  id_exame_origem?: number | null
}

// ── Encaminhamento ───────────────────────────────────────────────────────────

export type PrioridadeEncaminhamento = 'BAIXA' | 'NORMAL' | 'ALTA' | 'URGENTE';
export type TipoOrigemEncaminhamento = 'TRIAGEM' | 'IMITANCIOMETRIA' | 'EXAME' | 'QUEIXA' | 'RETORNO' | 'PLANO';

export interface EncaminhamentoResponse {
  id_encaminhamento: number
  id_tenant: number
  id_paciente: number
  id_usuario: number
  dt_encaminhamento: string
  ds_destino: string
  ds_motivo: string | null
  ds_status: string
  ds_prioridade: string
  dt_resolucao: string | null
  ds_tipo_origem: string | null
  id_origem: number | null
  fl_ativo: number
  dt_criacao: string
  dt_atualizacao: string
  historico?: HistoricoEncaminhamentoResponse[]
}

export interface HistoricoEncaminhamentoResponse {
  id_historico: number
  id_encaminhamento: number
  id_tenant: number
  id_usuario: number
  dt_mudanca: string
  ds_status_anterior: string | null
  ds_status_novo: string
  ds_observacao: string | null
}

export interface EncaminhamentoCreate {
  ds_destino: string
  ds_motivo?: string | null
  ds_prioridade?: PrioridadeEncaminhamento
  ds_tipo_origem?: TipoOrigemEncaminhamento
  id_origem?: number | null
}

export interface EncaminhamentoUpdate {
  ds_destino?: string
  ds_motivo?: string | null
  ds_status?: 'PENDENTE' | 'AGENDADO' | 'REALIZADO' | 'CANCELADO' | 'RECUSADO'
  ds_prioridade?: PrioridadeEncaminhamento
  ds_tipo_origem?: TipoOrigemEncaminhamento
  id_origem?: number | null
}

// ── PlanoAcompanhamento ──────────────────────────────────────────────────────

export interface PlanoAcompanhamentoResponse {
  id_plano: number
  id_tenant: number
  id_paciente: number
  id_usuario: number
  dt_plano: string
  ds_plano: string
  ds_status: string
  dt_proximo_retorno: string | null
  fl_ativo: number
  dt_criacao: string
  dt_atualizacao: string
}

export interface PlanoAcompanhamentoCreate {
  ds_plano: string
  dt_proximo_retorno?: string | null
}

export interface PlanoAcompanhamentoUpdate {
  ds_plano?: string
  ds_status?: 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO'
  dt_proximo_retorno?: string | null
}

// ── Timeline ─────────────────────────────────────────────────────────────────

export type TipoEventoTimeline =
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
  | 'REVISAO'

export interface TimelineItem {
  tipo: TipoEventoTimeline
  id_referencia: number
  dt_evento: string
  ds_resumo: string
  ds_detalhes: string | null
  id_usuario: number
}

export interface TimelineCompletaResponse {
  items: TimelineItem[]
}

// ── Comparação ───────────────────────────────────────────────────────────────

export type TipoItemComparacao = 'EXAME' | 'TRIAGEM' | 'IMITANCIOMETRIA' | 'DISPOSITIVO';

export interface ItemComparacaoBase {
  id_referencia: number;
  tipo: TipoItemComparacao;
  dt_evento: string;
  ds_tipo: string;
  ds_status: string;
  ds_resumo: string | null;
}

export interface ExameComparacao extends ItemComparacaoBase {
  tipo: 'EXAME';
  id_exame: number;
  id_paciente: number;
  nm_paciente: string | null;
  id_usuario: number;
  resultado_audio: any | null;
}

export interface TriagemComparacao extends ItemComparacaoBase {
  tipo: 'TRIAGEM';
  id_triagem: number;
  id_paciente: number;
  nm_paciente: string | null;
  id_usuario: number;
  ds_tipo_triagem: string | null;
  ds_resultado_global: string | null;
  resultado_json: any | null;
}

export interface ImitanciometriaComparacao extends ItemComparacaoBase {
  tipo: 'IMITANCIOMETRIA';
  id_imitanciometria: number;
  id_paciente: number;
  nm_paciente: string | null;
  id_usuario: number;
  ds_tipo_imitanciometria: string | null;
  resultado_json: any | null;
}

export type ItemComparacao = ExameComparacao | TriagemComparacao | ImitanciometriaComparacao;

export interface ComparacaoResponse {
  items: ItemComparacao[];
  avisos: string[];
}

// ── Histórico ────────────────────────────────────────────────────────────────

export interface HistoricoPacienteItem {
  tipo: TipoEventoTimeline
  id_referencia: number
  dt_evento: string
  ds_resumo: string
  ds_detalhes: string | null
  id_usuario: number
  nm_usuario: string | null
}

export interface HistoricoPacienteResponse {
  paciente: PacienteResponse
  items: HistoricoPacienteItem[]
  dt_geracao: string
  total_itens: number
}

// ── Funções ──────────────────────────────────────────────────────────────────

// Pacientes
export async function buscarPacientes(params?: {
  nm_paciente?: string
  ds_documento?: string
  skip?: number
  limit?: number
}): Promise<PacienteGerencialResponse> {
  const { data } = await api.get<PacienteGerencialResponse>('/pacientes', { params })
  return data
}

export async function buscarPacientePorId(idPaciente: number): Promise<PacienteResponse> {
  const { data } = await api.get<PacienteResponse>(`/pacientes/${idPaciente}`)
  return data
}

export async function criarPaciente(payload: PacienteCreate): Promise<PacienteResponse> {
  const { data } = await api.post<PacienteResponse>('/pacientes', payload)
  return data
}

export async function atualizarPaciente(idPaciente: number, payload: PacienteUpdate): Promise<PacienteResponse> {
  const { data } = await api.put<PacienteResponse>(`/pacientes/${idPaciente}`, payload)
  return data
}

export async function arquivarPaciente(idPaciente: number): Promise<void> {
  await api.delete(`/pacientes/${idPaciente}`)
}

// Timeline
export async function buscarTimeline(
  idPaciente: number,
  params?: { tipos?: TipoEventoTimeline[]; skip?: number; limit?: number }
): Promise<TimelineCompletaResponse> {
  const { data } = await api.get<TimelineCompletaResponse>(`/pacientes/${idPaciente}/timeline`, { params })
  return data
}

// Comparação
export async function compararItens(
  idPaciente: number,
  params: { id_exames?: number[]; id_triagens?: number[]; id_imitanciometrias?: number[]; id_dispositivos?: number[] }
): Promise<ComparacaoResponse> {
  const { data } = await api.get<ComparacaoResponse>(`/pacientes/${idPaciente}/comparacao`, {
    params,
  })
  return data
}

// Histórico
export async function exportarHistorico(idPaciente: number): Promise<HistoricoPacienteResponse> {
  const { data } = await api.get<HistoricoPacienteResponse>(`/pacientes/${idPaciente}/historico`)
  return data
}

// Queixas
export async function listarQueixas(idPaciente: number): Promise<QueixaResponse[]> {
  const { data } = await api.get<QueixaResponse[]>(`/pacientes/${idPaciente}/queixas`)
  return data
}

export async function criarQueixa(idPaciente: number, payload: QueixaCreate): Promise<QueixaResponse> {
  const { data } = await api.post<QueixaResponse>(`/pacientes/${idPaciente}/queixas`, payload)
  return data
}

export async function atualizarQueixa(idQueixa: number, payload: QueixaCreate): Promise<QueixaResponse> {
  const { data } = await api.put<QueixaResponse>(`/pacientes/queixas/${idQueixa}`, payload)
  return data
}

export async function arquivarQueixa(idQueixa: number): Promise<void> {
  await api.delete(`/pacientes/queixas/${idQueixa}`)
}

// Retornos
export async function listarRetornos(idPaciente: number): Promise<RetornoResponse[]> {
  const { data } = await api.get<RetornoResponse[]>(`/pacientes/${idPaciente}/retornos`)
  return data
}

export async function criarRetorno(idPaciente: number, payload: RetornoCreate): Promise<RetornoResponse> {
  const { data } = await api.post<RetornoResponse>(`/pacientes/${idPaciente}/retornos`, payload)
  return data
}

export async function atualizarRetorno(idRetorno: number, payload: RetornoCreate): Promise<RetornoResponse> {
  const { data } = await api.put<RetornoResponse>(`/pacientes/retornos/${idRetorno}`, payload)
  return data
}

export async function arquivarRetorno(idRetorno: number): Promise<void> {
  await api.delete(`/pacientes/retornos/${idRetorno}`)
}

// Encaminhamentos
export async function listarEncaminhamentos(idPaciente: number): Promise<EncaminhamentoResponse[]> {
  const { data } = await api.get<EncaminhamentoResponse[]>(`/pacientes/${idPaciente}/encaminhamentos`)
  return data
}

export async function criarEncaminhamento(idPaciente: number, payload: EncaminhamentoCreate): Promise<EncaminhamentoResponse> {
  const { data } = await api.post<EncaminhamentoResponse>(`/pacientes/${idPaciente}/encaminhamentos`, payload)
  return data
}

export async function atualizarEncaminhamento(idEncaminhamento: number, payload: EncaminhamentoUpdate): Promise<EncaminhamentoResponse> {
  const { data } = await api.put<EncaminhamentoResponse>(`/pacientes/encaminhamentos/${idEncaminhamento}`, payload)
  return data
}

export async function arquivarEncaminhamento(idEncaminhamento: number): Promise<void> {
  await api.delete(`/pacientes/encaminhamentos/${idEncaminhamento}`)
}

export async function obterHistoricoEncaminhamento(idEncaminhamento: number): Promise<HistoricoEncaminhamentoResponse[]> {
  const { data } = await api.get<HistoricoEncaminhamentoResponse[]>(`/pacientes/encaminhamentos/${idEncaminhamento}/historico`)
  return data
}

// Planos
export async function listarPlanos(idPaciente: number): Promise<PlanoAcompanhamentoResponse[]> {
  const { data } = await api.get<PlanoAcompanhamentoResponse[]>(`/pacientes/${idPaciente}/planos`)
  return data
}

export async function criarPlano(idPaciente: number, payload: PlanoAcompanhamentoCreate): Promise<PlanoAcompanhamentoResponse> {
  const { data } = await api.post<PlanoAcompanhamentoResponse>(`/pacientes/${idPaciente}/planos`, payload)
  return data
}

export async function atualizarPlano(idPlano: number, payload: PlanoAcompanhamentoUpdate): Promise<PlanoAcompanhamentoResponse> {
  const { data } = await api.put<PlanoAcompanhamentoResponse>(`/pacientes/planos/${idPlano}`, payload)
  return data
}

export async function arquivarPlano(idPlano: number): Promise<void> {
  await api.delete(`/pacientes/planos/${idPlano}`)
}