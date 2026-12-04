import { Card, Col, Row, Space, Tag, Typography } from 'antd'
import {
  CrownOutlined,
  ApartmentOutlined,
  ApiOutlined,
  TrademarkCircleOutlined,
} from '@ant-design/icons'
import EnterpriseGuard from './EnterpriseGuard'
import { useFeatures } from './features'

const { Title, Text } = Typography

function FeatureCard({
  feature,
  titulo,
  descricao,
  icone,
}: {
  feature: string
  titulo: string
  descricao: string
  icone: React.ReactNode
}) {
  return (
    <Col xs={24} md={8}>
      <Card style={{ height: '100%' }}>
        <Space align="start" style={{ marginBottom: 8 }}>
          {icone}
          <Title level={5} style={{ margin: 0 }}>
            {titulo}
          </Title>
        </Space>
        <Text type="secondary">{descricao}</Text>
        <div style={{ marginTop: 12 }}>
          <EnterpriseGuard feature={feature}>
            <Tag color="green">Ativo</Tag>
          </EnterpriseGuard>
        </div>
      </Card>
    </Col>
  )
}

export default function EnterprisePanel() {
  const { plan, enterprise, max_tenants } = useFeatures()

  return (
    <div>
      <Space style={{ marginBottom: 8 }} wrap>
        <CrownOutlined style={{ fontSize: 22, color: '#4a59c4' }} />
        <Title level={4} style={{ margin: 0 }}>
          Enterprise
        </Title>
        <Tag color={enterprise ? 'green' : 'default'}>Plano: {plan}</Tag>
        <Tag>Limite de tenants: {max_tenants}</Tag>
      </Space>
      <Text type="secondary">
        Recursos exclusivos da edição paga/SaaS. Ative uma licença Enterprise para liberá-los.
      </Text>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <FeatureCard
          feature="multi_tenancy"
          titulo="Multi-tenancy"
          descricao="Crie e gerencie múltiplos tenants (clínicas) isolados."
          icone={<ApartmentOutlined style={{ fontSize: 20, color: '#7aa2ff' }} />}
        />
        <FeatureCard
          feature="webhooks"
          titulo="Webhooks"
          descricao="Integre com PEP/WhatsApp via eventos exam.completed e pdf.generated."
          icone={<ApiOutlined style={{ fontSize: 20, color: '#7aa2ff' }} />}
        />
        <FeatureCard
          feature="white_label"
          titulo="White-label"
          descricao="Remova a marca Audiogram e use domínios/logos próprios."
          icone={<TrademarkCircleOutlined style={{ fontSize: 20, color: '#7aa2ff' }} />}
        />
      </Row>
    </div>
  )
}