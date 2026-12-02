import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import { getBranding } from '@/api/brandingService'
import type { TenantBranding } from '@/types'

interface BrandingContextType {
  branding: TenantBranding | null
  loading: boolean
  primaryColor: string
  secondaryColor: string
  appName: string
  logoUrl: string | null
  tenantName: string | null
}

const BrandingContext = createContext<BrandingContextType | undefined>(undefined)

export function BrandingProvider({ children }: { children: ReactNode }) {
  const [branding, setBranding] = useState<TenantBranding | null>(null)
  const [loading, setLoading] = useState(true)

  const loadBranding = useCallback(async () => {
    try {
      const b = await getBranding()
      setBranding(b)
    } catch {
      setBranding({
        app_name: import.meta.env.VITE_APP_NAME || 'Audiogram',
        app_short_name: import.meta.env.VITE_APP_SHORT_NAME || 'audiogram',
        nm_fantasia: null,
        ds_logo_url: null,
        ds_cor_primaria: import.meta.env.VITE_APP_PRIMARY_COLOR || null,
        ds_cor_secundaria: import.meta.env.VITE_APP_SECONDARY_COLOR || null,
      })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadBranding()
  }, [loadBranding])

  const primaryColor = branding?.ds_cor_primaria || import.meta.env.VITE_APP_PRIMARY_COLOR || '#667eea'
  const secondaryColor = branding?.ds_cor_secundaria || import.meta.env.VITE_APP_SECONDARY_COLOR || '#764ba2'
  const appName = branding?.app_name || import.meta.env.VITE_APP_NAME || 'Audiogram'
  const logoUrl = branding?.ds_logo_url || null
  const tenantName = branding?.nm_fantasia || null

  return (
    <BrandingContext.Provider
      value={{
        branding,
        loading,
        primaryColor,
        secondaryColor,
        appName,
        logoUrl,
        tenantName,
      }}
    >
      {children}
    </BrandingContext.Provider>
  )
}

export function useBranding(): BrandingContextType {
  const context = useContext(BrandingContext)
  if (!context) {
    throw new Error('useBranding must be used within a BrandingProvider')
  }
  return context
}
