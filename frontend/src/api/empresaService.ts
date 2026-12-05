import api from './client'

export interface Empresa {
  id_empresa: number
  id_tenant: number
  nm_razao_social: string
  nm_fantasia?: string | null
  ds_cnpj?: string | null
  ds_cnae?: string | null
  nr_grau_risco: number
  ds_email?: string | null
  ds_telefone?: string | null
  ds_endereco?: string | null
  fl_ativo: number
  dt_criacao?: string | null
}

export interface EmpresaCreate {
  nm_razao_social: string
  nm_fantasia?: string | null
  ds_cnpj?: string | null
  ds_cnae?: string | null
  nr_grau_risco?: number
  ds_email?: string | null
  ds_telefone?: string | null
  ds_endereco?: string | null
}

export async function listarEmpresas(busca?: string): Promise<Empresa[]> {
  const { data } = await api.get<Empresa[]>('/empresas', {
    params: busca ? { busca } : undefined,
  })
  return data
}

export async function criarEmpresa(payload: EmpresaCreate): Promise<Empresa> {
  const { data } = await api.post<Empresa>('/empresas', payload)
  return data
}

export async function atualizarEmpresa(
  idEmpresa: number,
  payload: Partial<EmpresaCreate>,
): Promise<Empresa> {
  const { data } = await api.put<Empresa>(`/empresas/${idEmpresa}`, payload)
  return data
}

export async function desativarEmpresa(idEmpresa: number): Promise<Empresa> {
  const { data } = await api.delete<Empresa>(`/empresas/${idEmpresa}`)
  return data
}
