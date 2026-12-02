import { Layout as AntLayout, Button, theme } from 'antd'
import { MenuFoldOutlined, MenuUnfoldOutlined } from '@ant-design/icons'
import { UserProfileDropdown } from './UserProfileDropdown'
import { User } from '@/types'

const { Header } = AntLayout

interface AppHeaderProps {
  collapsed: boolean
  onToggleSidebar: () => void
  usuario: User | null
  onOpenProfile: () => void
  onLogout: () => void
  appName: string
  logoUrl: string | null
  headerColor: string
}

export function AppHeader({ collapsed, onToggleSidebar, usuario, onOpenProfile, onLogout, appName, logoUrl, headerColor }: AppHeaderProps) {
  const { token: themeToken } = theme.useToken()
  const bg = headerColor || themeToken.colorPrimary

  return (
    <Header
      role="banner"
      aria-label="Barra superior de navegação"
      style={{
        padding: '0 24px',
        background: bg,
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 64,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined aria-hidden="true" /> : <MenuFoldOutlined aria-hidden="true" />}
          onClick={onToggleSidebar}
          aria-label={collapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
          aria-expanded={!collapsed}
          style={{ fontSize: '16px', width: 40, height: 40, color: '#fff' }}
        />
        {logoUrl ? (
          <img
            src={logoUrl}
            alt={appName}
            style={{ height: 32, width: 'auto', display: 'block' }}
          />
        ) : null}
        {!collapsed && logoUrl === null && (
          <span style={{ fontWeight: 600, fontSize: 18, marginLeft: 8 }}>{appName}</span>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <UserProfileDropdown
          usuario={usuario}
          onOpenProfile={onOpenProfile}
          onLogout={onLogout}
        />
      </div>
    </Header>
  )
}
