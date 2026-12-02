import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Spin, Typography } from 'antd'
import { useAuth } from '@/contexts'
import { getHomeStats } from '@/api/homeService'

const { Title, Text } = Typography

export default function HomePage() {
  const { usuario } = useAuth()
  const [stats, setStats] = useState<{
    resumo_mes: { exames_realizados: number }
    pendencias: { exames_pendentes: number }
  } | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getHomeStats().then((data) => {
      setStats(data)
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <Spin size="large" />
      </div>
    )
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={2} style={{ marginBottom: 24 }}>
        Bem-vindo, {usuario?.nm_usuario || 'Usuário'}
      </Title>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Exames Realizados (Mês)"
              value={stats?.resumo_mes.exames_realizados || 0}
              precision={0}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Exames Pendentes"
              value={stats?.pendencias.exames_pendentes || 0}
              precision={0}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Seu Perfil"
              value={usuario?.ds_perfil || '—'}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Conselho"
              value={usuario?.nr_conselho || 'Não informado'}
            />
          </Card>
        </Col>
      </Row>
      <div style={{ marginTop: 24 }}>
        <Title level={3}>Ações Rápidas</Title>
        <Row gutter={16} style={{ marginTop: 16 }}>
          <Col xs={24} sm={12} lg={6}>
            <Card style={{ cursor: 'pointer', height: '100%' }} onClick={() => window.location.href = '/audiometria'}>
              <Title level={4}>📊 Nova Audiometria</Title>
              <Text type="secondary">Criar ou editar exame de audiometria tonal e vocal</Text>
            </Card>
          </Col>
          <Col xs={24} sm={12} lg={6}>
            <Card style={{ cursor: 'pointer', height: '100%' }} onClick={() => window.location.href = '/audiometria?paciente=1'}>
              <Title level={4}>📋 Exames Recentes</Title>
              <Text type="secondary">Visualizar e gerenciar laudos gerados</Text>
            </Card>
          </Col>
        </Row>
      </div>
    </div>
  )
}
