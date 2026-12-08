import React from 'react'
import {
  IconHome,
  IconEar,
  IconCalendarCheck,
  IconFileSearch,
  IconSettings,
  IconGift,
  IconBug,
  IconWhatsapp,
  IconHardHat,
} from '../components/Sidebar/SidebarIcons'

export type MenuRole = 'ADMIN' | 'SUPERVISOR' | 'COORDENADOR' | 'OPERADOR' | 'CONSULTA'

export interface MenuConfigItem {
  key: string
  label: string | ((permissions: Record<MenuRole, boolean>) => string)
  icon?: React.ReactNode
  /** Rota interna (React Router). */
  path?: string
  /** Link externo (abre em nova aba). Usado por itens como Suporte. */
  href?: string
  /** 'section' renderiza um cabeçalho/separador não clicável. */
  type?: 'item' | 'section'
  roles?: MenuRole[]
  children?: MenuConfigItem[]
}

const WHATSAPP_URL =
  'https://wa.me/5541988950911?text=' +
  encodeURIComponent('Olá! Preciso de suporte com o Audiogram.')

export const menuTree: MenuConfigItem[] = [
  {
    key: '/home',
    label: 'Início',
    icon: <IconHome size={22} />,
    path: '/home',
  },
  {
    key: 'secao-sst',
    type: 'section',
    label: 'Medicina do Trabalho e Segurança do Trabalho',
    icon: <IconHardHat size={20} />,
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
    key: '/enterprise',
    label: 'Enterprise',
    icon: <IconSettings size={22} />,
    path: '/enterprise',
  },
  {
    key: '/novidades',
    label: 'Novidades',
    icon: <IconGift size={22} />,
    path: '/novidades',
  },
  {
    key: '/feedback',
    label: 'Sugerir melhoria / Problema',
    icon: <IconBug size={22} />,
    path: '/feedback',
  },
  {
    key: 'suporte',
    label: 'Suporte (WhatsApp)',
    icon: <IconWhatsapp size={22} />,
    href: WHATSAPP_URL,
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