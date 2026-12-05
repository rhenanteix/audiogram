import api from './client'

export type TipoASO =
  | 'ADMISSIONAL'
  | 'PERIODICO'
  | 'DEMISSIONAL'
  | 'MUDANCA_FUNCAO'
  | 'RETORNO_TRABALHO'

export type ResultadoASO = 'APTO' | 'APTO_COM_RESTRICOES' | 'INAPTO'

export const TIPO_ASO_LABEL: Record<TipoASO, string> = {
  ADMISSIONAL: 'Admissional',
  PERIODICO: 'Periódico',
  DEMISSIONAL: 'Demissional',
  MUDANCA_FUNCAO: 'Mudança de função',
  RETORNO_TRABALHO: 'Retorno ao trabalho',
}

export const RESULTADO_ASO_LABEL: Record<ResultadoASO, string> = {
  APTO: 'Apto',
  APTO_COM_RESTRICOES: 'Apto com restrições',
  INAPTO: 'Inapto',
}

export interface ASO {
  id_aso: number
  id_tenant: number
  id_trabalhador: number
  id_empresa: number
  id_usuario: number
  ds_tipo: TipoASO
  ds_resultado?: ResultadoASO | null
  ds_riscos?: string | null
  ds_exames_ids: number[]
  ds_restricoes?: string | null
  ds_observacoes?: string | null
  dt_aso: string
  dt_validade?: string | null
  ds_status: string
  dt_criacao?: string | null
  dt_finalizacao?: string | null
  nm_trabalhador?: string | null
  nm_empresa?: string | null
}

export interface ASOCreate {
  id_trabalhador: number
  ds_tipo: TipoASO
  ds_resultado?: ResultadoASO | null
  ds_riscos?: string | null
  ds_exames_ids?: number[]
  ds_restricoes?: string | null
  ds_observacoes?: string | null
  dt_aso?: string | null
}

export interface ExameVinculado {
  id_exame: number
  ds_tipo: string
  ds_status: string
  dt_exame: string
  nm_paciente?: string | null
}

export interface UltimoASO {
  aso: ASO | null
  exames: ExameVinculado[]
}

export async function listarASOs(filtros?: {
  id_trabalhador?: number
  id_empresa?: number
  ds_status?: string
}): Promise<ASO[]> {
  const { data } = await api.get<ASO[]>('/asos', { params: filtros })
  return data
}

export async function criarASO(payload: ASOCreate): Promise<ASO> {
  const { data } = await api.post<ASO>('/asos', payload)
  return data
}

export async function atualizarASO(
  idAso: number,
  payload: Partial<ASOCreate>,
): Promise<ASO> {
  const { data } = await api.put<ASO>(`/asos/${idAso}`, payload)
  return data
}

export async function finalizarASO(idAso: number): Promise<ASO> {
  const { data } = await api.post<ASO>(`/asos/${idAso}/finalizar`)
  return data
}

export async function baixarPdfASO(idAso: number): Promise<Blob> {
  const { data } = await api.post(`/asos/${idAso}/pdf`, null, {
    responseType: 'blob',
  })
  return data as Blob
}

export async function buscarUltimoASO(idTrabalhador: number): Promise<UltimoASO> {
  const { data } = await api.get<UltimoASO>(
    `/asos/trabalhador/${idTrabalhador}/ultimo`,
  )
  return data
}
