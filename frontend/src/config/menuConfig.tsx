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
  IconUsers,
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
    key: 'grupo-sst',
    label: 'ASO e SST',
    icon: <IconHardHat size={22} />,
    children: [
      {
        key: '/empresas',
        label: 'Empresas',
        icon: <IconUsers size={20} />,
        path: '/empresas',
      },
      {
        key: '/trabalhadores',
        label: 'Trabalhadores',
        icon: <IconUsers size={20} />,
        path: '/trabalhadores',
      },
      {
        key: '/asos',
        label: 'ASOs',
        icon: <IconClipboardList size={20} />,
        path: '/asos',
      },
      {
        key: '/vencimentos',
        label: 'Vencimentos (PCMSO)',
        icon: <IconCalendarCheck size={20} />,
        path: '/vencimentos',
      },
    ],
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