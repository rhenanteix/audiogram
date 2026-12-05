import { useEffect, useState } from 'react'
import { Table, Button, Tag, Typography, App, Select, Space } from 'antd'
import {
  PlusOutlined,
  ReloadOutlined,
  FilePdfOutlined,
  CheckOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import {
  listarASOs,
  finalizarASO,
  baixarPdfASO,
  TIPO_ASO_LABEL,
  RESULTADO_ASO_LABEL,
  type ASO,
} from '@/api/asoService'
import { listarEmpresas, type Empresa } from '@/api/empresaService'

const { Title, Text } = Typography

function statusTag(status: string) {
  return status === 'FINALIZADO' ? (
    <Tag color="green">Finalizado</Tag>
  ) : (
    <Tag color="orange">Rascunho</Tag>
  )
}

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

function formatarData(iso?: string | null) {
  if (!iso) return '—'
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

export default function AsosPage() {
  const { notification, message } = App.useApp()
  const navigate = useNavigate()
  const [items, setItems] = useState<ASO[]>([])
  const [empresas, setEmpresas] = useState<Empresa[]>([])
  const [loading, setLoading] = useState(false)
  const [filtroEmpresa, setFiltroEmpresa] = useState<number | undefined>(undefined)
  const [filtroStatus, setFiltroStatus] = useState<string | undefined>(undefined)
  const [busyId, setBusyId] = useState<number | null>(null)

  const carregar = (idEmpresa = filtroEmpresa, dsStatus = filtroStatus) => {
    setLoading(true)
    listarASOs({ id_empresa: idEmpresa, ds_status: dsStatus })
      .then(setItems)
      .catch(() => notification.error({ message: 'Erro ao carregar ASOs.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    listarEmpresas().then(setEmpresas).catch(() => undefined)
    carregar(undefined, undefined)
  }, [])

  const finalizar = async (aso: ASO) => {
    setBusyId(aso.id_aso)
    try {
      await finalizarASO(aso.id_aso)
      message.success('ASO finalizado.')
      carregar()
    } catch (err: unknown) {
      const detalhe = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail
      message.error(typeof detalhe === 'string' ? detalhe : 'Erro ao finalizar ASO.')
    } finally {
      setBusyId(null)
    }
  }

  const baixarPdf = async (aso: ASO) => {
    setBusyId(aso.id_aso)
    try {
      const blob = await baixarPdfASO(aso.id_aso)
      baixarBlob(blob, `aso_${aso.id_aso}.pdf`)
    } catch {
      notification.error({ message: 'Erro ao gerar o PDF do ASO.' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Atestados de Saúde Ocupacional (ASO)</Title>
      <Text type="secondary">
        A validade é calculada pelo sistema (NR-7: 12 ou 24 meses conforme idade e
        grau de risco). O demissional não gera próximo periódico.
      </Text>
      <div style={{ display: 'flex', gap: 8, margin: '16px 0', flexWrap: 'wrap' }}>
        <Select
          placeholder="Todas as empresas"
          allowClear
          style={{ minWidth: 220 }}
          value={filtroEmpresa}
          onChange={(v) => {
            setFiltroEmpresa(v)
            carregar(v, filtroStatus)
          }}
          options={empresas.map((e) => ({
            value: e.id_empresa,
            label: e.nm_fantasia || e.nm_razao_social,
          }))}
        />
        <Select
          placeholder="Todos os status"
          allowClear
          style={{ minWidth: 160 }}
          value={filtroStatus}
          onChange={(v) => {
            setFiltroStatus(v)
            carregar(filtroEmpresa, v)
          }}
          options={[
            { value: 'RASCUNHO', label: 'Rascunho' },
            { value: 'FINALIZADO', label: 'Finalizado' },
          ]}
        />
        <Button icon={<ReloadOutlined />} onClick={() => carregar()}>
          Atualizar
        </Button>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate('/asos/novo')}
        >
          Novo ASO
        </Button>
      </div>
      <Table<ASO>
        rowKey="id_aso"
        dataSource={items}
        loading={loading}
        pagination={{ pageSize: 20 }}
        columns={[
          { title: 'Trabalhador', dataIndex: 'nm_trabalhador' },
          { title: 'Empresa', dataIndex: 'nm_empresa' },
          {
            title: 'Tipo',
            dataIndex: 'ds_tipo',
            render: (v: string) => TIPO_ASO_LABEL[v as keyof typeof TIPO_ASO_LABEL] ?? v,
          },
          {
            title: 'Resultado',
            dataIndex: 'ds_resultado',
            render: (v: string | null) =>
              v ? RESULTADO_ASO_LABEL[v as keyof typeof RESULTADO_ASO_LABEL] ?? v : '—',
          },
          { title: 'Data', dataIndex: 'dt_aso', render: formatarData, width: 110 },
          {
            title: 'Validade',
            dataIndex: 'dt_validade',
            render: formatarData,
            width: 110,
          },
          { title: 'Status', dataIndex: 'ds_status', render: statusTag, width: 110 },
          {
            title: 'Ações',
            render: (_, record) => (
              <Space>
                {record.ds_status !== 'FINALIZADO' && (
                  <Button
                    type="link"
                    icon={<CheckOutlined />}
                    loading={busyId === record.id_aso}
                    onClick={() => finalizar(record)}
                  >
                    Finalizar
                  </Button>
                )}
                <Button
                  type="link"
                  icon={<FilePdfOutlined />}
                  loading={busyId === record.id_aso}
                  onClick={() => baixarPdf(record)}
                >
                  PDF
                </Button>
              </Space>
            ),
          },
        ]}
      />
    </div>
  )
}
