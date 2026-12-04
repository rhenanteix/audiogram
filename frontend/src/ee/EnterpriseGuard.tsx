import { Alert, Button } from 'antd'
import { CrownOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'
import { useHasFeature } from './features'

interface EnterpriseGuardProps {
  feature: string
  children: ReactNode
  fallback?: ReactNode
  onUpgrade?: () => void
}

/**
 * Oculta o conteúdo (ou exibe aviso de upgrade) quando a feature Enterprise
 * não está ativa na licença.
 */
export default function EnterpriseGuard({
  feature,
  children,
  fallback,
  onUpgrade,
}: EnterpriseGuardProps) {
  const enabled = useHasFeature(feature)
  if (enabled) return <>{children}</>
  if (fallback) return <>{fallback}</>
  return (
    <Alert
      type="info"
      showIcon
      icon={<CrownOutlined />}
      message="Recurso Enterprise"
      description={`Este recurso requer a feature "${feature}" ativa na licença Enterprise.`}
      action={
        onUpgrade ? (
          <Button size="small" type="primary" onClick={onUpgrade}>
            Conhecer planos
          </Button>
        ) : undefined
      }
    />
  )
}