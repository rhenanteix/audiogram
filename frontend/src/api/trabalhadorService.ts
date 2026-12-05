import api from './client'

export interface Trabalhador {
  id_trabalhador: number
  id_tenant: number
  id_empresa: number
  nm_trabalhador: string
  ds_cpf: string
  dt_nascimento?: string | null
  ds_funcao?: string | null
  ds_setor?: string | null
  dt_admissao?: string | null
  fl_ativo: number
  dt_criacao?: string | null
}

export interface TrabalhadorCreate {
  id_empresa: number
  nm_trabalhador: string
  ds_cpf: string
  dt_nascimento?: string | null
  ds_funcao?: string | null
  ds_setor?: string | null
  dt_admissao?: string | null
}

export async function listarTrabalhadores(
  filtros?: { id_empresa?: number; busca?: string },
): Promise<Trabalhador[]> {
  const { data } = await api.get<Trabalhador[]>('/trabalhadores', {
    params: filtros,
  })
  return data
}

export async function criarTrabalhador(payload: TrabalhadorCreate): Promise<Trabalhador> {
  const { data } = await api.post<Trabalhador>('/trabalhadores', payload)
  return data
}

export async function atualizarTrabalhador(
  idTrabalhador: number,
  payload: Partial<TrabalhadorCreate>,
): Promise<Trabalhador> {
  const { data } = await api.put<Trabalhador>(
    `/trabalhadores/${idTrabalhador}`,
    payload,
  )
  return data
}

export async function desativarTrabalhador(idTrabalhador: number): Promise<Trabalhador> {
  const { data } = await api.delete<Trabalhador>(`/trabalhadores/${idTrabalhador}`)
  return data
}
