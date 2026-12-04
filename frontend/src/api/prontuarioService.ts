import api from './client'

export type TipoProntuario =
  | 'PRONTUARIO_CLINICO'
  | 'ANAMNESE_AUDIOPEDICA'
  | 'AVALIACAO_PSICOSSOCIAL'
  | 'PRONTUARIO_MEDICO'
  | 'QUESTIONARIO_MEDICO'
  | 'TESTE_ROMBERG'
  | 'PRONTUARIO_CLINICO_COMPLETO'
  | 'ACUIDADE_VISUAL'

export const SLUG_POR_TIPO: Record<TipoProntuario, string> = {
  PRONTUARIO_CLINICO: 'prontuario-clinico',
  ANAMNESE_AUDIOPEDICA: 'anamnese-audiologica',
  AVALIACAO_PSICOSSOCIAL: 'avaliacao-psicossocial',
  PRONTUARIO_MEDICO: 'prontuario-medico',
  QUESTIONARIO_MEDICO: 'questionario-medico',
  TESTE_ROMBERG: 'teste-romberg',
  PRONTUARIO_CLINICO_COMPLETO: 'prontuario-clinico-completo',
  ACUIDADE_VISUAL: 'acuidade-visual',
}

export const TIPO_POR_SLUG: Record<string, TipoProntuario> = Object.fromEntries(
  Object.entries(SLUG_POR_TIPO).map(([tipo, slug]) => [slug, tipo as TipoProntuario]),
) as Record<string, TipoProntuario>

export interface ProntuarioCreate {
  id_paciente: number
  nm_paciente: string
  dt_nascimento_paciente?: string | null
  id_atendimento?: number | null
  ds_tipo: TipoProntuario
  ds_queixa_principal?: string | null
  ds_observacoes?: string | null
  ds_dados: Record<string, unknown>
}

export interface ProntuarioResponse {
  id_exame: number
  id_tenant: number
  id_paciente: number
  nm_paciente: string | null
  dt_nascimento_paciente: string | null
  id_atendimento: number | null
  id_usuario: number
  ds_tipo: string
  ds_status: string
  ds_queixa_principal: string | null
  ds_observacoes: string | null
  ds_dados: Record<string, unknown> | null
  dt_exame: string
}

export interface ProntuarioGerencialItem {
  id_exame: number
  id_paciente: number
  nm_paciente: string | null
  ds_tipo: string
  ds_status: string
  dt_exame: string
  nr_laudos: number
}

export interface ProntuarioGerencialResponse {
  total: number
  items: ProntuarioGerencialItem[]
}

export async function buscarProntuariosGerencial(
  dsTipo: TipoProntuario | undefined,
  nmPaciente?: string,
): Promise<ProntuarioGerencialResponse> {
  const { data } = await api.get<ProntuarioGerencialResponse>('/prontuarios/gerencial', {
    params: { ds_tipo: dsTipo, nm_paciente: nmPaciente || undefined, limit: 100 },
  })
  return data
}

export async function buscarProntuarioPorId(idExame: number): Promise<ProntuarioResponse> {
  const { data } = await api.get<ProntuarioResponse>(`/prontuarios/${idExame}`)
  return data
}

export async function criarProntuario(payload: ProntuarioCreate): Promise<ProntuarioResponse> {
  const { data } = await api.post<ProntuarioResponse>('/prontuarios', payload)
  return data
}

export async function atualizarProntuario(
  idExame: number,
  payload: ProntuarioCreate,
): Promise<ProntuarioResponse> {
  const { data } = await api.put<ProntuarioResponse>(`/prontuarios/${idExame}`, payload)
  return data
}

export async function alterarProntuarioFinalizado(
  idExame: number,
  payload: ProntuarioCreate,
): Promise<ProntuarioResponse> {
  const { data } = await api.patch<ProntuarioResponse>(`/prontuarios/${idExame}/alterar`, payload)
  return data
}

export async function finalizarProntuario(idExame: number): Promise<ProntuarioResponse> {
  const { data } = await api.post<ProntuarioResponse>(`/prontuarios/${idExame}/finalizar`)
  return data
}

export async function gerarLaudoProntuario(idExame: number): Promise<Blob> {
  const { data } = await api.post(`/prontuarios/${idExame}/laudo`, null, {
    responseType: 'blob',
  })
  return data
}

export async function downloadUltimoLaudoProntuario(idExame: number): Promise<Blob> {
  const { data } = await api.get(`/prontuarios/${idExame}/ultimo-laudo`, {
    responseType: 'blob',
  })
  return data
}

export async function gerarModeloProntuario(dsTipo: TipoProntuario): Promise<Blob> {
  const { data } = await api.get(`/prontuarios/modelo/${dsTipo}`, {
    responseType: 'blob',
  })
  return data
}