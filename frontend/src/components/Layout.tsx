import { useState, useEffect, useRef, useMemo } from 'react'
import { Layout as AntLayout, theme, Alert, Space, Typography } from 'antd'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import { useAuth, LayoutControlsContext } from '@/contexts'
import { useBranding } from '@/contexts/BrandingContext'
import { Sidebar } from './Sidebar/Sidebar'
import { MenuRole } from '../config/menuConfig'
import { AppHeader } from './Header/AppHeader'
import { UserProfileDrawer } from './Profile/UserProfileDrawer'
import { ReLoginModal } from './ReLoginModal'
import { EyeOutlined } from '@ant-design/icons'

const { Content } = AntLayout
const { Text } = Typography

function routeLabel(pathname: string): string {
  const ROUTE_NAMES: Record<string, string> = {
    '/home': 'Início',
    '/pacientes': 'Pacientes — Audiometrias',
    '/consulta': 'Consulta de Exames',
    '/admin': 'Painel Administrativo',
  }
  if (ROUTE_NAMES[pathname]) return ROUTE_NAMES[pathname]
  const match = Object.keys(ROUTE_NAMES)
    .filter((k) => pathname.startsWith(k))
    .sort((a, b) => b.length - a.length)[0]
  return match ? ROUTE_NAMES[match] : 'Página'
}

function RouteAnnouncer() {
  const location = useLocation()
  const [announcement, setAnnouncement] = useState('')
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const label = routeLabel(location.pathname)
    setAnnouncement('')
    const announceTimer = setTimeout(() => {
      setAnnouncement(`Navegou para: ${label}`)
    }, 50)
    const focusTimer = setTimeout(() => {
      const main = document.getElementById('main-content')
      const heading = main?.querySelector<HTMLElement>('h1')
      if (heading) {
        if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1')
        heading.focus({ preventScroll: false })
      }
    }, 150)
    return () => {
      clearTimeout(announceTimer)
      clearTimeout(focusTimer)
    }
  }, [location.pathname])

  return (
    <div
      role="status"
      aria-live="assertive"
      aria-atomic="true"
      style={{
        position: 'absolute',
        width: 1,
        height: 1,
        padding: 0,
        margin: -1,
        overflow: 'hidden',
        clip: 'rect(0,0,0,0)',
        whiteSpace: 'nowrap',
        border: 0,
      }}
    >
      {announcement}
    </div>
  )
}

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [profileVisible, setProfileVisible] = useState(false)
  const navigate = useNavigate()
  const { logout, usuario, isAdmin, isSupervisor, isCoordenador, isOperador, isConsulta } = useAuth()
  const { appName, primaryColor, logoUrl, tenantName, loading: brandingLoading } = useBranding()
  const { token: themeToken } = theme.useToken()

  const permissions: Record<MenuRole, boolean> = {
    ADMIN: !!isAdmin,
    SUPERVISOR: !!isSupervisor,
    COORDENADOR: !!isCoordenador,
    OPERADOR: !!isOperador,
    CONSULTA: !!isConsulta,
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const layoutControls = useMemo(
    () => ({
      collapsed,
      toggleSidebar: () => setCollapsed((c) => !c),
      openProfile: () => setProfileVisible(true),
    }),
    [collapsed],
  )

  const headerColor = brandingLoading ? themeToken.colorPrimary : primaryColor

  return (
    <LayoutControlsContext.Provider value={layoutControls}>
    <AntLayout style={{ minHeight: '100vh' }}>
      <a
        href="#main-content"
        className="skip-link"
        style={{
          position: 'absolute',
          top: -40,
          left: 0,
          background: '#000',
          color: '#fff',
          padding: '8px 12px',
          zIndex: 100,
          textDecoration: 'none',
          fontSize: 12,
          fontWeight: 500,
        }}
      >
        Pular para conteúdo principal
      </a>

      <Sidebar collapsed={collapsed} permissions={permissions} appName={appName} logoUrl={logoUrl} />

      <AntLayout>
        <AppHeader
          collapsed={collapsed}
          onToggleSidebar={() => setCollapsed(!collapsed)}
          usuario={usuario}
          onOpenProfile={() => setProfileVisible(true)}
          onLogout={handleLogout}
          appName={appName}
          logoUrl={logoUrl}
          headerColor={headerColor}
        />
        <RouteAnnouncer />
        <Content
          id="main-content"
          role="main"
          aria-label="Conteúdo principal da aplicação"
          style={{
            margin: 24,
            padding: 24,
            background: themeToken.colorBgContainer,
            borderRadius: themeToken.borderRadiusLG,
            minHeight: 360,
          }}
        >
          {isConsulta && (
            <Alert
              style={{ marginBottom: 16 }}
              type="warning"
              showIcon
              icon={<EyeOutlined />}
              message={
                <Space direction="vertical" size={0}>
                  <Text strong>Modo Somente Consulta</Text>
                  <Text type="secondary" style={{ fontSize: 12 }}>
                    Seu usuário permite apenas visualizar informações.
                  </Text>
                </Space>
              }
              banner
            />
          )}
          <Outlet />
        </Content>
      </AntLayout>

      <UserProfileDrawer
        open={profileVisible}
        onClose={() => setProfileVisible(false)}
        usuario={usuario}
        tenantName={tenantName}
      />

      <ReLoginModal />

      <style>{`
        .skip-link:focus {
          top: 0;
          left: 0;
          right: 0;
          width: 100%;
          padding: 12px;
          z-index: 1000;
        }
      `}</style>
    </AntLayout>
    </LayoutControlsContext.Provider>
  )
}
