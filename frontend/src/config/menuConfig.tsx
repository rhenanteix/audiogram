import React from 'react'
import {
  IconHome,
  IconEar,
  IconCalendarCheck,
  IconFileSearch,
  IconSettings,
} from '../components/Sidebar/SidebarIcons'

export type MenuRole = 'ADMIN' | 'SUPERVISOR' | 'COORDENADOR' | 'OPERADOR' | 'CONSULTA'

export interface MenuConfigItem {
  key: string
  label: string | ((permissions: Record<MenuRole, boolean>) => string)
  icon?: React.ReactNode
  path?: string
  roles?: MenuRole[]
  children?: MenuConfigItem[]
}

export const menuTree: MenuConfigItem[] = [
  {
    key: '/home',
    label: 'Início',
    icon: <IconHome size={22} />,
    path: '/home',
  },
  {
    key: 'grupo-exames',
    label: 'Exames audiométricos',
    icon: <IconEar size={22} />,
    children: [
      {
        key: '/pacientes',
        label: 'Pacientes Agendados',
        icon: <IconCalendarCheck size={20} />,
        path: '/pacientes',
      },
      {
        key: '/consulta',
        label: 'Consulta de Exames',
        icon: <IconFileSearch size={20} />,
        path: '/consulta',
      },
    ],
  },
  {
    key: '/admin',
    label: 'Painel Administrativo',
    icon: <IconSettings size={22} />,
    path: '/admin',
    roles: ['ADMIN'],
  },
]

export function filterMenuByRoles(
  items: MenuConfigItem[],
  permissions: Record<MenuRole, boolean>
): MenuConfigItem[] {
  return items.reduce<MenuConfigItem[]>((acc, item) => {
    if (item.roles && item.roles.length > 0) {
      const hasPermission = item.roles.some((role) => permissions[role])
      if (!hasPermission) return acc
    }
    const newItem = { ...item }
    if (newItem.children) {
      newItem.children = filterMenuByRoles(newItem.children, permissions)
      if (newItem.children.length === 0) {
        return acc
      }
    }
    acc.push(newItem)
    return acc
  }, [])
}
