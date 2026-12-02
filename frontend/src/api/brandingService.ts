import api from './client'
import type { TenantBranding } from '@/types'

export async function getBranding(): Promise<TenantBranding> {
  const { data } = await api.get<TenantBranding>('/tenants/branding')
  return data
}
