import api from './client'

export interface HomeStats {
  resumo_mes: {
    exames_realizados: number
  }
  pendencias: {
    exames_pendentes: number
  }
}

export async function getHomeStats(): Promise<HomeStats> {
  const { data } = await api.get<HomeStats>('/home/geral')
  return data
}
