import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react'
import type { ReactNode } from 'react'
import { login as loginService, getMe } from '@/api'
import posthog, { isPostHogConfigured } from '@/posthog'
import type { User, Perfil } from '@/types'

const TOKEN_KEY = 'access_token'
const APP_SHORT_NAME = import.meta.env.VITE_APP_SHORT_NAME || 'audiogram'
const TENANT_STORAGE_KEY = `${APP_SHORT_NAME}_tenant`

const DEV_BYPASS_AUTH = false
const FAKE_TOKEN = 'dev-bypass-token'
const FAKE_USER: User = {
  id_usuario: 1,
  id_tenant: 1,
  nm_login: 'admin',
  nm_usuario: 'Admin (dev)',
  ds_email: 'admin@dev.local',
  ds_perfil: 'ADMIN',
  dt_criacao: null,
  fl_ativo: 1,
  nr_conselho: 'CREFONO 12345',
  ds_especialidade: 'Fonoaudiologia',
}

interface AuthContextType {
  token: string | null
  usuario: User | null
  perfil: Perfil | null
  isAuthenticated: boolean
  loading: boolean
  tenantSlug: string
  setTenantSlug: (slug: string) => void
  isAdmin: boolean
  isSupervisor: boolean
  isCoordenador: boolean
  isOperador: boolean
  isConsulta: boolean
  isSessionExpired: boolean
  clearSessionExpired: () => void
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(DEV_BYPASS_AUTH ? FAKE_TOKEN : null)
  const [usuario, setUsuario] = useState<User | null>(DEV_BYPASS_AUTH ? FAKE_USER : null)
  const [loading, setLoading] = useState(!DEV_BYPASS_AUTH)
  const [tenantSlug, setTenantSlugState] = useState<string>(
    () => sessionStorage.getItem(TENANT_STORAGE_KEY) || 'clinica'
  )
  const [isSessionExpired, setIsSessionExpired] = useState(false)

  const tokenRef = useRef<string | null>(null)
  const identifiedUserIdRef = useRef<string | null>(null)
  useEffect(() => { tokenRef.current = token }, [token])

  const fetchMe = useCallback(async (tkn: string) => {
    try {
      sessionStorage.setItem(TOKEN_KEY, tkn)
      const me = await getMe()
      setUsuario(me)

      if (isPostHogConfigured) {
        const userId = String(me.id_usuario)
        if (identifiedUserIdRef.current && identifiedUserIdRef.current !== userId) {
          posthog.reset()
        }
        posthog.identify(userId, {
          email: me.ds_email,
          name: me.nm_usuario,
          role: me.ds_perfil,
        })
        identifiedUserIdRef.current = userId
      }
    } catch {
      window.dispatchEvent(new CustomEvent('auth-unauthorized'))
    }
  }, [])

  useEffect(() => {
    localStorage.removeItem(TOKEN_KEY)
    if (DEV_BYPASS_AUTH) {
      sessionStorage.setItem(TOKEN_KEY, FAKE_TOKEN)
      setLoading(false)
      return
    }
    const saved = sessionStorage.getItem(TOKEN_KEY)
    if (saved) {
      setToken(saved)
      fetchMe(saved).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [fetchMe])

  useEffect(() => {
    const syncSession = () => {
      if (DEV_BYPASS_AUTH) return
      if (!sessionStorage.getItem(TOKEN_KEY) && tokenRef.current !== null) {
        window.dispatchEvent(new CustomEvent('auth-unauthorized'))
      }
    }
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncSession()
    }
    const handleUnauthorized = () => {
      setIsSessionExpired(true)
    }
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('auth-unauthorized', handleUnauthorized)
    const id = setInterval(syncSession, 2000)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('auth-unauthorized', handleUnauthorized)
      clearInterval(id)
    }
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const data = await loginService(username, password)
    sessionStorage.setItem(TOKEN_KEY, data.access_token)
    setToken(data.access_token)
    await fetchMe(data.access_token)
    window.dispatchEvent(new CustomEvent('auth-session-renewed'))
  }, [fetchMe])

  const logout = useCallback(() => {
    if (isPostHogConfigured) {
      posthog.reset()
    }
    identifiedUserIdRef.current = null

    sessionStorage.removeItem(TOKEN_KEY)
    sessionStorage.removeItem(TENANT_STORAGE_KEY)
    setToken(null)
    setUsuario(null)
    setTenantSlugState('clinica')
  }, [])

  const setTenantSlug = useCallback((slug: string) => {
    sessionStorage.setItem(TENANT_STORAGE_KEY, slug)
    setTenantSlugState(slug)
  }, [])

  const refreshUser = useCallback(async () => {
    const tkn = tokenRef.current
    if (tkn) {
      await fetchMe(tkn)
    }
  }, [fetchMe])

  return (
    <AuthContext.Provider
      value={{
        token,
        usuario,
        perfil: (usuario?.ds_perfil ?? null) as Perfil | null,
        isAuthenticated: !!token,
        loading,
        tenantSlug,
        setTenantSlug,
        isAdmin: usuario?.ds_perfil === 'ADMIN',
        isSupervisor: usuario?.ds_perfil === 'SUPERVISOR',
        isCoordenador: usuario?.ds_perfil === 'COORDENADOR',
        isOperador: usuario?.ds_perfil === 'OPERADOR',
        isConsulta: usuario?.ds_perfil === 'CONSULTA',
        isSessionExpired,
        clearSessionExpired: () => setIsSessionExpired(false),
        login,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
