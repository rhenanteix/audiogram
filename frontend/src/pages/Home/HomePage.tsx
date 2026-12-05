import { useEffect, useState } from 'react'
import { Card, Row, Col, Statistic, Spin, Typography, Button, Progress, Tag } from 'antd'
import {
  AudioOutlined,
  FileDoneOutlined,
  ClockCircleOutlined,
  IdcardOutlined,
  SafetyCertificateOutlined,
  PlusOutlined,
  ProfileOutlined,
  ArrowRightOutlined,
  CheckCircleFilled,
  MinusCircleOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts'
import { getHomeStats } from '@/api/homeService'
import { buscarResumoVencimentos, type VencimentoResumo } from '@/api/vencimentoService'
import './Home.css'

const { Title, Text } = Typography

interface Stats {
  resumo_mes: { exames_realizados: number }
  pendencias: { exames_pendentes: number }
}

const checklist = [
  { key: 'logo', label: 'Adicionar a logo da clínica' },
  { key: 'cores', label: 'Personalizar as cores da marca' },
  { key: 'paciente', label: 'Emitir o primeiro exame' },
]

export default function HomePage() {
  const { usuario } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState<Stats | null>(null)
  const [resumoVencimentos, setResumoVencimentos] = useState<VencimentoResumo | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getHomeStats()
      .then((data) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
    buscarResumoVencimentos()
      .then(setResumoVencimentos)
      .catch(() => setResumoVencimentos(null))
  }, [])

  const totalExames = stats?.resumo_mes.exames_realizados ?? 0
  const doneCount = totalExames > 0 ? 1 : 0
  const progress = Math.round((doneCount / checklist.length) * 100)

  if (loading) {
    return (
      <div className="home-loading">
        <Spin size="large" />
      </div>
    )
  }

  const firstName = usuario?.nm_usuario?.split(' ')[0] || 'Usuário'

  return (
    <div className="home">
      <section className="home-hero">
        <div className="home-hero__content">
          <Text className="home-hero__eyebrow">Visão geral</Text>
          <Title className="home-hero__title">Bem-vindo(a), {firstName}</Title>
          <Text className="home-hero__subtitle">
            Gerencie seus exames audiométricos e laudos em um só lugar.
          </Text>
          <div className="home-hero__actions">
            <Button
              type="primary"
              size="large"
              icon={<PlusOutlined />}
              onClick={() => navigate('/audiometria')}
            >
              Emitir exame
            </Button>
            <Button
              size="large"
              ghost
              icon={<ProfileOutlined />}
              onClick={() => navigate('/exames-recentes')}
            >
              Ver exames recentes
            </Button>
          </div>
        </div>
        <div className="home-hero__art" aria-hidden="true">
          <div className="home-hero__ring home-hero__ring--1" />
          <div className="home-hero__ring home-hero__ring--2" />
          <AudioOutlined className="home-hero__audio" />
        </div>
      </section>

      <Row gutter={[16, 16]} className="home-stats">
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card" bordered={false}>
            <span className="stat-card__icon stat-card__icon--blue">
              <FileDoneOutlined />
            </span>
            <Statistic title="Exames no mês" value={totalExames} precision={0} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card" bordered={false}>
            <span className="stat-card__icon stat-card__icon--amber">
              <ClockCircleOutlined />
            </span>
            <Statistic
              title="Exames pendentes"
              value={stats?.pendencias.exames_pendentes ?? 0}
              precision={0}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card" bordered={false}>
            <span className="stat-card__icon stat-card__icon--violet">
              <IdcardOutlined />
            </span>
            <Statistic title="Seu perfil" value={usuario?.ds_perfil || '—'} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="stat-card" bordered={false}>
            <span className="stat-card__icon stat-card__icon--green">
              <SafetyCertificateOutlined />
            </span>
            <Statistic title="Conselho" value={usuario?.nr_conselho || 'Não informado'} />
          </Card>
        </Col>
      </Row>

      {resumoVencimentos !== null && (
        <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
          <Col span={24}>
            <Card bordered={false}>
              <div
                style={{
                  display: 'flex',
                  gap: 16,
                  alignItems: 'center',
                  flexWrap: 'wrap',
                }}
              >
                <span className="stat-card__icon stat-card__icon--amber">
                  <ClockCircleOutlined />
                </span>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <strong>Periódicos vencendo (PCMSO)</strong>
                  <div>
                    <Text type="secondary">
                      {resumoVencimentos.vencidos} vencido(s) ·{' '}
                      {resumoVencimentos.vencendo_30} vencendo em 30 dias ·{' '}
                      {resumoVencimentos.vencendo_90} vencendo em 90 dias ·{' '}
                      {resumoVencimentos.sem_aso} sem ASO
                    </Text>
                  </div>
                </div>
                <Button onClick={() => navigate('/vencimentos')}>
                  Ver vencimentos <ArrowRightOutlined />
                </Button>
              </div>
            </Card>
          </Col>
        </Row>
      )}

      <Row gutter={[16, 16]} className="home-lower">
        <Col xs={24} lg={16}>
          <Card
            className="quick-card"
            bordered={false}
            title={<span className="quick-card__title">Ações rápidas</span>}
          >
            <div className="quick-grid">
              <button type="button" className="quick-item" onClick={() => navigate('/audiometria')}>
                <span className="quick-item__icon quick-item__icon--blue">
                  <AudioOutlined />
                </span>
                <span className="quick-item__body">
                  <strong>Nova audiometria</strong>
                  <small>Tonal, vocal e mascaramento</small>
                </span>
                <ArrowRightOutlined className="quick-item__arrow" />
              </button>
              <button type="button" className="quick-item" onClick={() => navigate('/exames-recentes')}>
                <span className="quick-item__icon quick-item__icon--violet">
                  <ProfileOutlined />
                </span>
                <span className="quick-item__body">
                  <strong>Exames recentes</strong>
                  <small>Visualizar e gerar laudos</small>
                </span>
                <ArrowRightOutlined className="quick-item__arrow" />
              </button>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Card
            className="check-card"
            bordered={false}
            title={<span className="quick-card__title">Configuração da clínica</span>}
            extra={<Tag color={progress === 100 ? 'success' : 'processing'}>{progress}%</Tag>}
          >
            <Progress percent={progress} showInfo={false} strokeColor="#5b6ee6" />
            <ul className="check-list">
              {checklist.map((item) => {
                const done = item.key === 'paciente' ? totalExames > 0 : false
                return (
                  <li key={item.key} className={done ? 'is-done' : ''}>
                    {done ? (
                      <CheckCircleFilled className="check-icon check-icon--done" />
                    ) : (
                      <MinusCircleOutlined className="check-icon" />
                    )}
                    <span>{item.label}</span>
                  </li>
                )
              })}
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  )
}