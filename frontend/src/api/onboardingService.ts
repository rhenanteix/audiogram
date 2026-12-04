import api from './client'
import type { TokenResponse, User } from '@/types'

export interface OnboardingPayload {
  nm_clinica: string
  nm_usuario: string
  ds_email: string
  ds_senha: string
}

export interface OnboardingResponse extends TokenResponse {
  tenant_slug: string
  user: User
}

export async function registerOnboarding(payload: OnboardingPayload): Promise<OnboardingResponse> {
  const { data } = await api.post<OnboardingResponse>('/onboarding/register', payload)
  return data
}

export async function verifyEmail(token: string): Promise<{ detail: string }> {
  const { data } = await api.get<{ detail: string }>('/onboarding/verify', { params: { token } })
  return data
}