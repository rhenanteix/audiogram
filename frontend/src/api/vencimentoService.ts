import api from './client'

export interface VencimentoItem {
  id_trabalhador: number
  nm_trabalhador: string
  ds_cpf: string
  ds_funcao?: string | null
  ds_setor?: string | null
  id_empresa: number
  nm_empresa?: string | null
  dt_ultimo_aso?: string | null
  dt_validade?: string | null
  dias_restantes?: number | null
  ds_situacao: 'VENCIDO' | 'VENCENDO' | 'SEM_ASO'
}

export interface VencimentoResumo {
  vencidos: number
  vencendo_30: number
  vencendo_90: number
  sem_aso: number
  total_trabalhadores: number
}

export interface VencimentosResponse {
  dias: number
  total: number
  items: VencimentoItem[]
}

export async function listarVencimentos(dias = 30): Promise<VencimentosResponse> {
  const { data } = await api.get<VencimentosResponse>('/vencimentos', {
    params: { dias },
  })
  return data
}

export async function buscarResumoVencimentos(): Promise<VencimentoResumo> {
  const { data } = await api.get<VencimentoResumo>('/vencimentos/resumo')
  return data
}

export async function exportarVencimentosCsv(dias = 30): Promise<Blob> {
  const { data } = await api.get('/vencimentos/exportar', {
    params: { dias },
    responseType: 'blob',
  })
  return data as Blob
}
