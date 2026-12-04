import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, Typography, App, Input, Card } from 'antd'
import {
  EyeOutlined,
  DownloadOutlined,
  ReloadOutlined,
  FilePdfOutlined,
  PlusOutlined,
} from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import {
  buscarProntuariosGerencial,
  downloadUltimoLaudoProntuario,
  gerarLaudoProntuario,
  type ProntuarioGerencialItem,
  type TipoProntuario,
} from '@/api/prontuarioService'

const { Title, Text } = Typography

const ROTULO: Record<TipoProntuario, string> = {
  PRONTUARIO_CLINICO: 'Prontuário Clínico',
  ACUIDADE_VISUAL: 'Acuidade Visual',
}

const BASE_PATH: Record<TipoProntuario, string> = {
  PRONTUARIO_CLINICO: '/exames-clinicos',
  ACUIDADE_VISUAL: '/acuidade-visual',
}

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

export default function ProntuariosListPage({ tipo }: { tipo: TipoProntuario }) {
  const { notification } = App.useApp()
  const navigate = useNavigate()
  const base = BASE_PATH[tipo]
  const [items, setItems] = useState<ProntuarioGerencialItem[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [busca, setBusca] = useState('')
  const [busyId, setBusyId] = useState<number | null>(null)

  const carregar = (nmPaciente = busca) => {
    setLoading(true)
    buscarProntuariosGerencial(tipo, nmPaciente)
      .then((res) => {
        setItems(res.items)
        setTotal(res.total)
      })
      .catch(() => notification.error({ message: 'Erro ao carregar prontuários.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregar('')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipo])

  const baixarLaudo = async (item: ProntuarioGerencialItem) => {
    setBusyId(item.id_exame)
    try {
      const blob = await downloadUltimoLaudoProntuario(item.id_exame)
      baixarBlob(blob, `prontuario_${item.id_exame}.pdf`)
    } catch {
      notification.warning({ message: 'Nenhum laudo disponível para este prontuário.' })
    } finally {
      setBusyId(null)
    }
  }

  const gerarLaudo = async (item: ProntuarioGerencialItem) => {
    setBusyId(item.id_exame)
    try {
      const blob = await gerarLaudoProntuario(item.id_exame)
      baixarBlob(blob, `prontuario_${item.id_exame}.pdf`)
      notification.success({ message: 'PDF gerado com sucesso.' })
      carregar()
    } catch {
      notification.error({ message: 'Erro ao gerar o PDF.' })
    } finally {
      setBusyId(null)
    }
  }

  const columns = [
    {
      title: 'Paciente',
      dataIndex: 'nm_paciente',
      key: 'nm_paciente',
      render: (v: string | null, r: ProntuarioGerencialItem) =>
        v || <Text type="secondary">Cód. {r.id_paciente}</Text>,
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
      render: (_: unknown, r: ProntuarioGerencialItem) => (
        <Space wrap>
          <Button
            size="small"
            type="primary"
            icon={<EyeOutlined />}
            onClick={() => navigate(`${base}/${r.id_exame}`)}
          >
            Visualizar
          </Button>
          {r.nr_laudos > 0 ? (
            <Button
              size="small"
              icon={<DownloadOutlined />}
              loading={busyId === r.id_exame}
              onClick={() => baixarLaudo(r)}
            >
              Baixar PDF
            </Button>
          ) : (
            r.ds_status === 'FINALIZADO' && (
              <Button
                size="small"
                icon={<FilePdfOutlined />}
                loading={busyId === r.id_exame}
                onClick={() => gerarLaudo(r)}
              >
                Gerar PDF
              </Button>
            )
          )}
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Card style={{ marginBottom: 16 }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
          <div>
            <Title level={4} style={{ margin: 0 }}>
              {ROTULO[tipo]}
            </Title>
            <Text type="secondary">Prontuários e laudos gerados</Text>
          </div>
          <Space wrap>
            <Input.Search
              placeholder="Buscar por nome do paciente"
              allowClear
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              onSearch={(v) => carregar(v)}
              style={{ width: 260 }}
            />
            <Button icon={<ReloadOutlined />} onClick={() => carregar()}>
              Atualizar
            </Button>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate(`${base}/novo`)}>
              Novo
            </Button>
          </Space>
        </Space>
      </Card>

      <Table
        rowKey="id_exame"
        columns={columns as never}
        dataSource={items}
        loading={loading}
        pagination={{ pageSize: 10, showSizeChanger: false }}
        locale={{ emptyText: 'Nenhum prontuário encontrado.' }}
        scroll={{ x: 720 }}
      />
      <Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
        Total: {total}
      </Text>
    </div>
  )
}