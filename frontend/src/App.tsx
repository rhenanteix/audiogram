import { Suspense, lazy, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { ConfigProvider, App as AntdApp, Result, Button, Spin } from 'antd'
import { StyleProvider, legacyLogicalPropertiesTransformer } from '@ant-design/cssinjs'
import ptBR from 'antd/locale/pt_BR'
import { ErrorBoundary } from 'react-error-boundary'
import { AuthProvider, BrandingProvider } from '@/contexts'
import { ProtectedRoute, AppLayout } from '@/components'

const LoginPage = lazy(() => import('@/pages/Login').then((m) => ({ default: m.LoginPage })))
const RegisterPage = lazy(() => import('@/pages/Register').then((m) => ({ default: m.RegisterPage })))
const VerifyEmailPage = lazy(() => import('@/pages/VerifyEmail').then((m) => ({ default: m.VerifyEmailPage })))
const HomePage = lazy(() => import('@/pages/Home').then((m) => ({ default: m.HomePage })))
const AudiometriaPage = lazy(() => import('@/pages/Audiometria').then((m) => ({ default: m.AudiometriaPage })))
const ExamesRecentesPage = lazy(() => import('@/pages/ExamesRecentes').then((m) => ({ default: m.ExamesRecentesPage })))
const ProntuariosListPage = lazy(() => import('@/pages/Prontuarios').then((m) => ({ default: m.ProntuariosListPage })))
const ProntuarioFormPage = lazy(() => import('@/pages/Prontuarios').then((m) => ({ default: m.ProntuarioFormPage })))
const AcuidadeVisualPage = lazy(() => import('@/pages/Prontuarios').then((m) => ({ default: m.AcuidadeVisualPage })))
const GeradorProntuariosPage = lazy(() => import('@/pages/Prontuarios').then((m) => ({ default: m.GeradorProntuariosPage })))
const EnterprisePanel = lazy(() => import('@/ee/EnterprisePanel'))
const LandingPage = lazy(() => import('@/pages/Landing').then((m) => ({ default: m.LandingPage })))
const PricingPage = lazy(() => import('@/pages/Pricing').then((m) => ({ default: m.PricingPage })))
const NovidadesPage = lazy(() => import('@/pages/Novidades').then((m) => ({ default: m.NovidadesPage })))
const FeedbackPage = lazy(() => import('@/pages/Feedback').then((m) => ({ default: m.FeedbackPage })))
const EmpresasPage = lazy(() => import('@/pages/Empresas').then((m) => ({ default: m.EmpresasPage })))
const TrabalhadoresPage = lazy(() => import('@/pages/Trabalhadores').then((m) => ({ default: m.TrabalhadoresPage })))
const AsosPage = lazy(() => import('@/pages/Asos').then((m) => ({ default: m.AsosPage })))
const AsoFormPage = lazy(() => import('@/pages/Asos').then((m) => ({ default: m.AsoFormPage })))
const VencimentosPage = lazy(() => import('@/pages/Vencimentos').then((m) => ({ default: m.VencimentosPage })))

function RouteFallback() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <Spin size="large" />
    </div>
  )
}

function ScrollToHash() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    const id = decodeURIComponent(hash.slice(1))
    let tries = 0
    let timer: ReturnType<typeof setTimeout>
    const tryScroll = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else if (tries++ < 20) {
        timer = setTimeout(tryScroll, 50)
      }
    }
    timer = setTimeout(tryScroll, 0)
    return () => clearTimeout(timer)
  }, [pathname, hash])
  return null
}

function ErrorFallback({ error, resetErrorBoundary }: any) {
  return (
    <div style={{ padding: 24, display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f5f5f5' }}>
      <Result
        status="500"
        title="Ocorreu um erro inesperado"
        subTitle={error?.message || "Houve uma falha ao renderizar a tela. Os dados não salvos podem ter sido perdidos."}
        extra={
          <Button type="primary" onClick={resetErrorBoundary}>
            Tentar Novamente
          </Button>
        }
      />
    </div>
  )
}

export default function App() {
  return (
    <StyleProvider hashPriority="high" transformers={[legacyLogicalPropertiesTransformer]}>
      <ConfigProvider
        locale={ptBR}
        theme={{
          hashed: false,
          token: {
            colorPrimary: '#5b6ee6',
            colorInfo: '#5b6ee6',
            colorBgLayout: '#f4f6fb',
            borderRadius: 10,
            fontFamily:
              "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          },
        }}
      >
        <AntdApp>
          <AuthProvider>
            <BrandingProvider>
<BrowserRouter>
              <ScrollToHash />
              <Suspense fallback={<RouteFallback />}>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/pricing" element={<PricingPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/verify-email" element={<VerifyEmailPage />} />

                  <Route
                    element={
                      <ProtectedRoute>
                        <ErrorBoundary FallbackComponent={ErrorFallback}>
                          <AppLayout />
                        </ErrorBoundary>
                      </ProtectedRoute>
                    }
                  >
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/audiometria" element={<AudiometriaPage />} />
                    <Route path="/exames-recentes" element={<ExamesRecentesPage />} />
                    <Route path="/exames-clinicos" element={<ProntuariosListPage />} />
                    <Route path="/exames-clinicos/:slug" element={<ProntuariosListPage />} />
                    <Route path="/exames-clinicos/:slug/novo" element={<ProntuarioFormPage />} />
                    <Route path="/exames-clinicos/:slug/:id" element={<ProntuarioFormPage />} />
                    <Route path="/acuidade-visual" element={<ProntuariosListPage />} />
                    <Route path="/acuidade-visual/novo" element={<AcuidadeVisualPage />} />
                    <Route path="/acuidade-visual/:id" element={<AcuidadeVisualPage />} />
                    <Route path="/gerador-prontuarios" element={<GeradorProntuariosPage />} />
                    <Route path="/novidades" element={<NovidadesPage />} />
                    <Route path="/feedback" element={<FeedbackPage />} />
                    <Route path="/empresas" element={<EmpresasPage />} />
                    <Route path="/trabalhadores" element={<TrabalhadoresPage />} />
                    <Route path="/asos" element={<AsosPage />} />
                    <Route path="/asos/novo" element={<AsoFormPage />} />
                    <Route path="/vencimentos" element={<VencimentosPage />} />
                    <Route path="/enterprise" element={<EnterprisePanel />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/home" replace />} />
</Routes>
              </Suspense>
            </BrowserRouter>
            </BrandingProvider>
          </AuthProvider>
        </AntdApp>
      </ConfigProvider>
    </StyleProvider>
  )
}
