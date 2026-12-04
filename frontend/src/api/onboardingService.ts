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