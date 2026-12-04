import api from './client'
import type { TokenResponse, User } from '@/types'

export async function login(username: string, password: string): Promise<TokenResponse> {
  const params = new URLSearchParams()
  params.append('username', username)
  params.append('password', password)

  const { data } = await api.post<TokenResponse>('/auth/token', params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })
  return data
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<User>('/auth/me')
  return data
}

export async function updateMe(payload: {
  nr_conselho?: string | null
  ds_especialidade?: string | null
}): Promise<User> {
  const { data } = await api.put<User>('/auth/me', payload)
  return data
}

export async function changePassword(payload: {
  username: string
  current_password: string
  new_password: string
}): Promise<any> {
  const { data } = await api.post('/auth/change-password', payload)
  return data
}

export async function registerUser(payload: any): Promise<any> {
  const { data } = await api.post('/auth/register', payload)
  return data
}
