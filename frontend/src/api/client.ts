import axios from 'axios'

// VITE_API_URL explícito (mesmo vazio "") tem prioridade.
// Se não definido: em produção (Vercel) usa Render; em dev/local usa relativo (proxy).
const hasExplicitApiUrl = import.meta.env.VITE_API_URL !== undefined
const API_URL = hasExplicitApiUrl
  ? import.meta.env.VITE_API_URL
  : import.meta.env.PROD
    ? 'https://audiogram-9d33.onrender.com'
    : ''
const APP_SHORT_NAME = import.meta.env.VITE_APP_SHORT_NAME || 'audiogram'

const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
})

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // White-label: identifica o tenant em cada requisição
  const tenantSlug = sessionStorage.getItem(`${APP_SHORT_NAME}_tenant`) || 'clinica'
  config.headers['X-Tenant-ID'] = tenantSlug
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.includes('/login')) {
      window.dispatchEvent(new CustomEvent('auth-unauthorized'))
    }
    return Promise.reject(error)
  },
)

export default api
