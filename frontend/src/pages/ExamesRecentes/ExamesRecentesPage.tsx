import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, Typography, App, Input } from 'antd'
import { EyeOutlined, DownloadOutlined, ReloadOutlined, FilePdfOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import {
  buscarExamesGerencial,
  downloadUltimoLaudo,
  gerarLaudoPdf,
  type ExameGerencialItem,
} from '@/api/exameService'
import posthog, { isPostHogConfigured } from '@/posthog'

const { Title, Text } = Typography

function statusTag(status: string) {
  return status === 'FINALIZADO' ? <Tag color="green">Finalizado</Tag> : <Tag color="orange">Rascunho</Tag>
}

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

export default function ExamesRecentesPage() {
  const { notification } = App.useApp()
  const navigate = useNavigate()
  const [items, setItems] = useState<ExameGerencialItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [busca, setBusca] = useState('')
  const [busyId, setBusyId] = useState<number | null>(null)

  const carregar = (nmPaciente = busca) => {
    setLoading(true)
    buscarExamesGerencial({ nm_paciente: nmPaciente || undefined, limit: 100 })
      .then((res) => {
        setItems(res.items)
        setTotal(res.total)
      })
      .catch(() => notification.error({ message: 'Erro ao carregar exames recentes.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregar('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const abrirExame = (idExame: number) => navigate(`/audiometria?idExame=${idExame}`)

  const baixarLaudo = async (item: ExameGerencialItem) => {
    setBusyId(item.id_exame)
    try {
      const blob = await downloadUltimoLaudo(item.id_exame)
      baixarBlob(blob, `laudo_audio_${item.id_exame}.pdf`)
      if (isPostHogConfigured) {
        posthog.capture('existing_exam_report_downloaded')
      }
    } catch {
      notification.warning({ message: 'Nenhum laudo disponível para este exame.' })
    } finally {
      setBusyId(null)
    }
  }

  const gerarLaudo = async (item: ExameGerencialItem) => {
    setBusyId(item.id_exame)
    try {
      const blob = await gerarLaudoPdf(item.id_exame)
      baixarBlob(blob, `laudo_audio_${item.id_exame}.pdf`)
      if (isPostHogConfigured) {
        posthog.capture('exam_report_generated')
      }
      notification.success({ message: 'Laudo gerado com sucesso.' })
      carregar()
    } catch {
      notification.error({ message: 'Erro ao gerar o laudo.' })
    } finally {
      setBusyId(null)
    }
  }

  const columns = [
    {
      title: 'Paciente',
      dataIndex: 'nm_paciente',
      key: 'nm_paciente',
      render: (v: string | null, r: ExameGerencialItem) => v || <Text type="secondary">Cód. {r.id_paciente}</Text>,
    },
    {
      title: 'Data',
      dataIndex: 'dt_exame',
      key: 'dt_exame',
      render: (v: string) => new Date(v).toLocaleString('pt-BR'),
      width: 180,
    },
    { title: 'Status', dataIndex: 'ds_status', key: 'ds_status', render: statusTag, width: 120 },
    {
      title: 'Laudos',
      dataIndex: 'nr_laudos',
      key: 'nr_laudos',
      width: 90,
      render: (n: number) => n,
    },
    {
      title: 'Ações',
      key: 'acoes',
      render: (_: unknown, r: ExameGerencialItem) => (
        <Space wrap>
          <Button size="small" type="primary" icon={<EyeOutlined />} onClick={() => abrirExame(r.id_exame)}>
            Visualizar
          </Button>
          {r.nr_laudos > 0 ? (
            <Button
              size="small"
              icon={<DownloadOutlined />}
              loading={busyId === r.id_exame}
              onClick={() => baixarLaudo(r)}
            >
              Baixar laudo
            </Button>
          ) : (
            r.ds_status === 'FINALIZADO' && (
              <Button
                size="small"
                icon={<FilePdfOutlined />}
                loading={busyId === r.id_exame}
                onClick={() => gerarLaudo(r)}
              >
                Gerar laudo
              </Button>
            )
          )}
          {r.ds_status === 'FINALIZADO' && (
            <Button
              size="small"
              onClick={() => navigate(`/asos/novo?exame=${r.id_exame}`)}
            >
              Gerar ASO
            </Button>
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Title level={4} style={{ margin: 0 }}>
          Exames Recentes
        </Title>
        <Space wrap>
          <Input.Search
            placeholder="Buscar por nome do paciente"
            allowClear
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onSearch={(v) => {
              if (isPostHogConfigured) {
                posthog.capture('exam_search_submitted')
              }
              carregar(v)
            }}
            style={{ width: 260 }}
          />
          <Button icon={<ReloadOutlined />} onClick={() => carregar()}>
            Atualizar
          </Button>
        </Space>
      </Space>

      <Table
        rowKey="id_exame"
        columns={columns as never}
        dataSource={items}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: false }}
        locale={{ emptyText: 'Nenhum exame encontrado.' }}
        scroll={{ x: 720 }}
      />
      <Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
        Total de exames: {total}
      </Text>
    </div>
  )
}