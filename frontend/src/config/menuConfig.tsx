import React from 'react'
import {
  IconHome,
  IconEar,
  IconCalendarCheck,
  IconFileSearch,
  IconSettings,
  IconStethoscope,
  IconEye,
  IconBrain,
  IconClipboardList,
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
    key: 'grupo-exames-clinicos',
    label: 'Exames Clínicos',
    icon: <IconStethoscope size={22} />,
    children: [
      {
        key: '/exames-clinicos/prontuario-clinico',
        label: 'Prontuário Clínico',
        icon: <IconFileSearch size={20} />,
        path: '/exames-clinicos/prontuario-clinico',
      },
      {
        key: '/exames-clinicos/anamnese-audiologica',
        label: 'Anamnese Audiológica',
        icon: <IconEar size={20} />,
        path: '/exames-clinicos/anamnese-audiologica',
      },
      {
        key: '/exames-clinicos/avaliacao-psicossocial',
        label: 'Avaliação Psicossocial',
        icon: <IconBrain size={20} />,
        path: '/exames-clinicos/avaliacao-psicossocial',
      },
      {
        key: '/exames-clinicos/prontuario-medico',
        label: 'Prontuário Médico',
        icon: <IconFileSearch size={20} />,
        path: '/exames-clinicos/prontuario-medico',
      },
      {
        key: '/exames-clinicos/questionario-medico',
        label: 'Questionário Médico',
        icon: <IconClipboardList size={20} />,
        path: '/exames-clinicos/questionario-medico',
      },
      {
        key: '/exames-clinicos/teste-romberg',
        label: 'Teste de Romberg',
        icon: <IconFileSearch size={20} />,
        path: '/exames-clinicos/teste-romberg',
      },
      {
        key: '/exames-clinicos/prontuario-clinico-completo',
        label: 'Prontuário Clínico (Completo)',
        icon: <IconClipboardList size={20} />,
        path: '/exames-clinicos/prontuario-clinico-completo',
      },
    ],
  },
  {
    key: '/acuidade-visual',
    label: 'Acuidade Visual',
    icon: <IconEye size={22} />,
    path: '/acuidade-visual',
  },
  {
    key: '/gerador-prontuarios',
    label: 'Gerador de Prontuários',
    icon: <IconFileSearch size={22} />,
    path: '/gerador-prontuarios',
  },
  {
    key: '/enterprise',
    label: 'Enterprise',
    icon: <IconSettings size={22} />,
    path: '/enterprise',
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
