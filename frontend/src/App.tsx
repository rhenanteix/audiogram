import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider, App as AntdApp, Result, Button } from 'antd'
import { StyleProvider, legacyLogicalPropertiesTransformer } from '@ant-design/cssinjs'
import ptBR from 'antd/locale/pt_BR'
import { ErrorBoundary } from 'react-error-boundary'
import { AuthProvider, BrandingProvider } from '@/contexts'
import { ProtectedRoute, AppLayout } from '@/components'
import { LoginPage } from '@/pages/Login'
import { RegisterPage } from '@/pages/Register'
import { VerifyEmailPage } from '@/pages/VerifyEmail'
import { HomePage } from '@/pages/Home'
import { AudiometriaPage } from '@/pages/Audiometria'
import { ExamesRecentesPage } from '@/pages/ExamesRecentes'
import {
  ProntuariosListPage,
  ProntuarioFormPage,
  AcuidadeVisualPage,
  GeradorProntuariosPage,
} from '@/pages/Prontuarios'
import EnterprisePanel from '@/ee/EnterprisePanel'
import { LandingPage } from '@/pages/Landing'
import { PricingPage } from '@/pages/Pricing'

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
                    <Route path="/enterprise" element={<EnterprisePanel />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/home" replace />} />
                </Routes>
              </BrowserRouter>
            </BrandingProvider>
          </AuthProvider>
        </AntdApp>
      </ConfigProvider>
    </StyleProvider>
  )
}
