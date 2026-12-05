import { useEffect, useState } from 'react'
import {
  Table,
  Button,
  Typography,
  App,
  Segmented,
  Card,
  Row,
  Col,
  Statistic,
  Tag,
} from 'antd'
import { DownloadOutlined, ReloadOutlined } from '@ant-design/icons'
import {
  listarVencimentos,
  buscarResumoVencimentos,
  exportarVencimentosCsv,
  type VencimentoItem,
  type VencimentoResumo,
} from '@/api/vencimentoService'

const { Title, Text } = Typography

function situacaoTag(situacao: string) {
  if (situacao === 'VENCIDO') return <Tag color="red">Vencido</Tag>
  if (situacao === 'SEM_ASO') return <Tag color="volcano">Sem ASO</Tag>
  return <Tag color="orange">Vencendo</Tag>
}

function formatarData(iso?: string | null) {
  if (!iso) return '—'
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

export default function VencimentosPage() {
  const { notification } = App.useApp()
  const [dias, setDias] = useState(30)
  const [items, setItems] = useState<VencimentoItem[]>([])
  const [resumo, setResumo] = useState<VencimentoResumo | null>(null)
  const [loading, setLoading] = useState(false)

  const carregar = (d = dias) => {
    setLoading(true)
    listarVencimentos(d)
      .then((res) => setItems(res.items))
      .catch(() => notification.error({ message: 'Erro ao carregar vencimentos.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    buscarResumoVencimentos().then(setResumo).catch(() => undefined)
    carregar(30)
  }, [])

  const exportar = async () => {
    try {
      const blob = await exportarVencimentosCsv(dias)
      baixarBlob(blob, `vencimentos_${dias}d.csv`)
    } catch {
      notification.error({ message: 'Erro ao exportar CSV.' })
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Vencimentos do periódico (PCMSO)</Title>
      <Text type="secondary">
        Trabalhadores com o periódico vencido, vencendo na janela escolhida ou
        sem ASO finalizado. Não há envio automático nesta fase.
      </Text>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="Vencidos" value={resumo?.vencidos ?? 0} valueStyle={{ color: '#cf1322' }} />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="Vencendo em 30 dias" value={resumo?.vencendo_30 ?? 0} />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="Vencendo em 90 dias" value={resumo?.vencendo_90 ?? 0} />
          </Card>
        </Col>
        <Col xs={12} lg={6}>
          <Card>
            <Statistic title="Sem ASO" value={resumo?.sem_aso ?? 0} />
          </Card>
        </Col>
      </Row>
      <div style={{ display: 'flex', gap: 8, margin: '16px 0', flexWrap: 'wrap' }}>
        <Segmented
          value={dias}
          onChange={(v) => {
            const d = v as number
            setDias(d)
            carregar(d)
          }}
          options={[
            { label: '30 dias', value: 30 },
            { label: '60 dias', value: 60 },
            { label: '90 dias', value: 90 },
          ]}
        />
        <Button icon={<ReloadOutlined />} onClick={() => carregar()}>
          Atualizar
        </Button>
        <Button type="primary" icon={<DownloadOutlined />} onClick={exportar}>
          Exportar CSV
        </Button>
      </div>
      <Table<VencimentoItem>
        rowKey="id_trabalhador"
        dataSource={items}
        loading={loading}
        pagination={{ pageSize: 20 }}
        columns={[
          { title: 'Trabalhador', dataIndex: 'nm_trabalhador' },
          { title: 'CPF', dataIndex: 'ds_cpf' },
          { title: 'Função', dataIndex: 'ds_funcao' },
          { title: 'Empresa', dataIndex: 'nm_empresa' },
          {
            title: 'Último ASO',
            dataIndex: 'dt_ultimo_aso',
            render: formatarData,
            width: 110,
          },
          {
            title: 'Validade',
            dataIndex: 'dt_validade',
            render: formatarData,
            width: 110,
          },
          {
            title: 'Dias restantes',
            dataIndex: 'dias_restantes',
            render: (v: number | null) => (v === null || v === undefined ? '—' : v),
            width: 120,
          },
          { title: 'Situação', dataIndex: 'ds_situacao', render: situacaoTag },
        ]}
      />
    </div>
  )
}
