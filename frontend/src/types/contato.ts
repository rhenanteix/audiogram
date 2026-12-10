export interface ContatoCreate {
  nm_primeiro_nome: string
  nm_sobrenome: string
  ds_email: string
  ds_empresa?: string
  ds_tamanho_empresa?: string
  ds_observacao?: string
}

export interface ContatoResponse extends ContatoCreate {
  id_contato: number
  fl_ativo: number
  dt_criacao: string
}
