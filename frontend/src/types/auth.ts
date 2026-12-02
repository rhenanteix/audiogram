// ============================
// Types — User & Auth
// ============================

export type Perfil = 'ADMIN' | 'SUPERVISOR' | 'COORDENADOR' | 'OPERADOR' | 'CONSULTA'

export interface User {
  id_usuario:         number
  id_tenant:          number
  nm_login:           string
  nm_usuario:         string
  ds_email:           string
  ds_perfil:          Perfil
  dt_criacao:         string | null
  fl_ativo:           number
  nr_conselho:        string | null
  ds_especialidade:   string | null
}

export interface LoginPayload {
  username: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}

export interface UserCreate {
  nm_login: string
  nm_usuario: string
  ds_email: string
  ds_senha: string
  id_tenant: number
  nr_conselho?: string
  ds_especialidade?: string
  ds_perfil?: Perfil
}

export interface TenantBranding {
  app_name: string
  app_short_name: string
  nm_fantasia: string | null
  ds_logo_url: string | null
  ds_cor_primaria: string | null
  ds_cor_secundaria: string | null
}

export interface Tenant {
  id_tenant: number
  slug: string
  nm_razao_social: string
  nm_fantasia: string | null
  ds_cor_primaria: string | null
  ds_cor_secundaria: string | null
}
