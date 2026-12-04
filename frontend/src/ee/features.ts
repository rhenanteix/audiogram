import { useEffect, useState } from 'react'
import { getSystemFeatures, type SystemFeatures } from '@/api/systemService'

const COMMUNITY_FALLBACK: SystemFeatures = {
  plan: 'community',
  enterprise: false,
  max_tenants: 1,
  features: [],
  expires_at: null,
}

let cache: SystemFeatures | null = null

export function useFeatures(): SystemFeatures {
  const [features, setFeatures] = useState<SystemFeatures>(cache ?? COMMUNITY_FALLBACK)

  useEffect(() => {
    if (cache) return
    let active = true
    getSystemFeatures()
      .then((f) => {
        cache = f
        if (active) setFeatures(f)
      })
      .catch(() => {
        /* mantém fallback community */
      })
    return () => {
      active = false
    }
  }, [])

  return features
}

export function useHasFeature(feature: string): boolean {
  const { features } = useFeatures()
  return features.includes(feature)
}