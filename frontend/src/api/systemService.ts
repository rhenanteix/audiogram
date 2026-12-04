import api from './client'

export interface SystemFeatures {
  plan: 'community' | 'enterprise'
  enterprise: boolean
  max_tenants: number
  features: string[]
  expires_at: string | null
}

export async function getSystemFeatures(): Promise<SystemFeatures> {
  const { data } = await api.get<SystemFeatures>('/system/features')
  return data
}