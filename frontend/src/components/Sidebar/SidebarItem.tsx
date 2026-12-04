import { useMemo } from 'react'
import * as Tooltip from '@radix-ui/react-tooltip'
import { useLocation, useNavigate } from 'react-router-dom'
import { MenuConfigItem, MenuRole } from '../../config/menuConfig'
import './Sidebar.css'

interface SidebarItemProps {
  item: MenuConfigItem
  collapsed: boolean
  permissions: Record<MenuRole, boolean>
  isSubmenu?: boolean
}

export function SidebarItem({ item, collapsed, permissions, isSubmenu = false }: SidebarItemProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const currentPath = location.pathname

  // Resolve dynamic label
  const label = typeof item.label === 'function' ? item.label(permissions) : item.label

  // Precise route matching so /pacientes doesn't match /pts/pacientes
  const isActive = useMemo(() => {
    if (!item.path) return false
    if (item.path === '/home') {
      return currentPath === '/' || currentPath === '/home'
    }
    if (item.path === '/pacientes') {
      return currentPath === '/pacientes' || currentPath.startsWith('/pacientes/')
    }
    return currentPath === item.path || currentPath.startsWith(item.path + '/')
  }, [item.path, currentPath])

  const handleClick = () => {
    if (item.path) {
      navigate(item.path)
    }
  }

  if (collapsed) {
    const collapsedContent = (
      <span className="sidebar-collapsed-icon" aria-hidden="true">
        {item.icon}
      </span>
    )
    const collapsedLabel = typeof label === 'string' ? label : undefined
    return (
      <Tooltip.Provider delayDuration={150}>
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            {item.href ? (
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="sidebar-collapsed-btn"
                aria-label={collapsedLabel}
              >
                {collapsedContent}
              </a>
            ) : (
              <button
                type="button"
                className="sidebar-collapsed-btn"
                onClick={handleClick}
                data-active={isActive}
                aria-current={isActive ? 'page' : undefined}
                aria-label={collapsedLabel}
              >
                {collapsedContent}
              </button>
            )}
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content className="SidebarTooltipContent" side="right" sideOffset={12}>
              {label}
              <Tooltip.Arrow className="SidebarTooltipArrow" />
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      </Tooltip.Provider>
    )
  }

  const inner = (
    <>
      <span className="sidebar-item-icon" aria-hidden="true">
        {item.icon}
      </span>
      <span className="sidebar-item-label">{label}</span>
    </>
  )

  if (item.href) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={`sidebar-nav-item ${isSubmenu ? 'sidebar-submenu-item' : 'sidebar-root-item'}`}
      >
        {inner}
      </a>
    )
  }

  return (
    <button
      type="button"
      className={`sidebar-nav-item ${isSubmenu ? 'sidebar-submenu-item' : 'sidebar-root-item'}`}
      onClick={handleClick}
      data-active={isActive}
      aria-current={isActive ? 'page' : undefined}
    >
      {inner}
    </button>
  )
}
