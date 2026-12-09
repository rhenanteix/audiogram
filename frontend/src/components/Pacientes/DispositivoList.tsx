import { Table, Tag, Button, Space, Tooltip, Popconfirm, Form, Select, Modal, Typography, message, Divider } from 'antd'
import { EditOutlined, DeleteOutlined, EyeOutlined, PlusOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import type {
  DispositivoListResponse,
  DispositivoResponse,
  StatusDispositivo,
  TipoOrigemDispositivo,
  Lateralidade,
} from '@/types/dispositivos'
import dispositivoService from '@/api/dispositivoService'
import DispositivoForm from './DispositivoForm'

const { Option } = Select
const { Title, Text } = Typography

const STATUS_LABELS: Record<StatusDispositivo, string> = {
  PRESCRITO: 'Prescrito',
  EM_TESTE: 'Em Teste',
  ENTREGUE: 'Entregue',
  AJUSTADO: 'Ajustado',
  EM_ACOMPANHAMENTO: 'Em Acompanhamento',
  EM_SUSPENSO: 'Suspenso',
  FINALIZADO: 'Finalizado',
  DEVOLVIDO: 'Devolvido',
  CANCELADO: 'Cancelado',
  ARQUIVADO: 'Arquivado',
}

const STATUS_TAG_COLORS: Record<StatusDispositivo, string> = {
  PRESCRITO: 'blue',
  EM_TESTE: 'cyan',
  ENTREGUE: 'green',
  AJUSTADO: 'green',
  EM_ACOMPANHAMENTO: 'blue',
  EM_SUSPENSO: 'orange',
  FINALIZADO: 'purple',
  DEVOLVIDO: 'red',
  CANCELADO: 'red',
  ARQUIVADO: 'gray',
}

const ORIGEM_LABELS: Record<TipoOrigemDispositivo, string> = {
  EXAME: 'Exame',
  TRIAGEM: 'Triagem',
  IMITANCIOMETRIA: 'Imitanciometria',
  QUEIXA: 'Queixa',
  RETORNO: 'Retorno',
  PLANO: 'Plano',
  ENCAMINHAMENTO: 'Encaminhamento',
}

const LATERALIDADE_LABELS: Record<Lateralidade, string> = {
  OD: 'OD',
  OE: 'OE',
  BINAURAL: 'Binaural',
}

interface DispositivoListProps {
  idPaciente: number
  onRefresh: () => Promise<void>
}

export default function DispositivoList({ idPaciente, onRefresh }: DispositivoListProps) {
  const [data, setData] = useState<DispositivoListResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<DispositivoListResponse | null>(null)
  const [detailVisible, setDetailVisible] = useState(false)
  const [detailItem, setDetailItem] = useState<DispositivoResponse | null>(null)
  const [filters, setFilters] = useState({ fl_ativo: 1 })

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPaciente, filters.fl_ativo])

  useEffect(() => {
    if (!modalVisible) {
      loadData()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalVisible])

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await dispositivoService.listarPorPaciente(idPaciente, filters.fl_ativo)
      setData(res)
    } catch (error) {
      message.error('Erro ao carregar dispositivos')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      if (editingItem) {
        await dispositivoService.atualizar(editingItem.id_dispositivo, values)
        message.success('Dispositivo atualizado')
      } else {
        await dispositivoService.criar(idPaciente, values)
        message.success('Dispositivo registrado')
      }
      setModalVisible(false)
      setEditingItem(null)
      await onRefresh()
    } catch (error: any) {
      const detail = error.response?.data?.detail || 'Erro ao salvar dispositivo'
      // Extrair mensagem amigavel do erro do PostgreSQL
      let msg = detail
      if (typeof detail === 'string' && detail.includes('value too long')) {
        msg = 'Um dos campos excede o tamanho permitido. Verifique os dados informados.'
      } else if (typeof detail === 'string' && detail.includes('violates foreign key')) {
        msg = 'Referência inválida: exame ou encaminhamento selecionado não existe.'
      }
      message.error(msg)
    }
  }

  const handleOpenModal = (item?: DispositivoListResponse) => {
    setEditingItem(item || null)
    setModalVisible(true)
  }

  const handleCloseModal = () => {
    setModalVisible(false)
    setEditingItem(null)
  }

  const handleViewDetail = async (item: DispositivoListResponse) => {
    try {
      const res = await dispositivoService.obter(item.id_dispositivo)
      setDetailItem(res)
      setDetailVisible(true)
    } catch (error) {
      message.error('Erro ao carregar detalhes')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await dispositivoService.arquivar(id)
      message.success('Dispositivo arquivado')
      await onRefresh()
    } catch (error) {
      message.error('Erro ao arquivar')
    }
  }

  const columns = [
    {
      title: 'Data',
      dataIndex: 'dt_criacao',
      width: 160,
      render: (v: string) => new Date(v).toLocaleString('pt-BR'),
      sorter: true,
    },
    {
      title: 'Fabricante',
      dataIndex: 'ds_fabricante',
      width: 160,
      render: (v: string | null) => v || '—',
    },
    {
      title: 'Modelo',
      dataIndex: 'ds_modelo',
      width: 160,
      render: (v: string | null) => v || '—',
    },
    {
      title: 'Tipo',
      dataIndex: 'ds_tipo',
      width: 140,
      render: (v: string | null) => v || '—',
    },
    {
      title: 'Lateralidade',
      dataIndex: 'ds_lateralidade',
      width: 120,
      render: (v: Lateralidade | null) => v ? LATERALIDADE_LABELS[v] : '—',
    },
    {
      title: 'Status',
      dataIndex: 'ds_status',
      width: 140,
      render: (v: StatusDispositivo) => (
        <Tag color={STATUS_TAG_COLORS[v] || 'default'}>{STATUS_LABELS[v] || v}</Tag>
      ),
      sorter: true,
      filters: Object.entries(STATUS_LABELS).map(([value, label]) => ({ text: label, value })),
      onFilter: (value: React.Key | boolean, record: DispositivoListResponse) => record.ds_status === value,
    },
    {
      title: 'Ações',
      width: 160,
      fixed: 'right' as const,
      render: (_: any, record: DispositivoListResponse) => (
        <Space>
          <Tooltip title="Visualizar">
            <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleViewDetail(record)} />
          </Tooltip>
          <Tooltip title="Editar">
            <Button type="text" icon={<EditOutlined />} size="small" onClick={() => handleOpenModal(record)} />
          </Tooltip>
          <Popconfirm title="Arquivar este dispositivo?" onConfirm={() => handleDelete(record.id_dispositivo)} okText="Sim" cancelText="Não">
            <Button type="text" danger icon={<DeleteOutlined />} size="small">Arquivar</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <Space style={{ marginBottom: 16 }} wrap>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>Novo Dispositivo</Button>
        <Form layout="inline" onFinish={(v) => { setFilters(v); loadData(); }}>
          <Form.Item name="fl_ativo" label="Mostrar" style={{ marginRight: 16 }}>
            <Select style={{ width: 140 }} placeholder="Status">
              <Option value={1}>Ativos</Option>
              <Option value={0}>Arquivados</Option>
            </Select>
          </Form.Item>
        </Form>
      </Space>

      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        rowKey="id_dispositivo"
        pagination={{ pageSize: 10, showSizeChanger: true }}
        onChange={() => loadData()}
      />

      <Modal
        title={editingItem ? 'Editar Dispositivo' : 'Novo Dispositivo'}
        open={modalVisible}
        onCancel={handleCloseModal}
        width={700}
        destroyOnClose
      >
        <DispositivoForm
          initialValues={editingItem ? (editingItem as any) : undefined}
          onFinish={handleSubmit}
          loading={loading}
          dispositivoExistente={editingItem ? (editingItem as any) : undefined}
        />
      </Modal>

      <Modal
        title="Detalhes do Dispositivo"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        width={800}
        destroyOnClose
      >
        {detailItem && (
          <Space direction="vertical" style={{ width: '100%' }} align="start">
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', width: '100%' }}>
              <div><Title level={5}>ID</Title><Text>{detailItem.id_dispositivo}</Text></div>
              <div><Title level={5}>Fabricante</Title><Text>{detailItem.ds_fabricante || '—'}</Text></div>
              <div><Title level={5}>Modelo</Title><Text>{detailItem.ds_modelo || '—'}</Text></div>
              <div><Title level={5}>Tipo</Title><Text>{detailItem.ds_tipo || '—'}</Text></div>
              <div><Title level={5}>Lateralidade</Title><Text>{detailItem.ds_lateralidade ? LATERALIDADE_LABELS[detailItem.ds_lateralidade] : '—'}</Text></div>
              <div><Title level={5}>Número de Série</Title><Text>{detailItem.ds_numero_serie || '—'}</Text></div>
              <div><Title level={5}>Identificador Interno</Title><Text>{detailItem.ds_identificador_interno || '—'}</Text></div>
              <div><Title level={5}>Estilo/Tecnologia</Title><Text>{detailItem.ds_estilo_tecnologia || '—'}</Text></div>
              <div><Title level={5}>Status</Title><Text><Tag color={STATUS_TAG_COLORS[detailItem.ds_status]}>{STATUS_LABELS[detailItem.ds_status]}</Tag></Text></div>
              <div><Title level={5}>Prescrição</Title><Text>{formatDate(detailItem.dt_prescricao)}</Text></div>
              <div><Title level={5}>Entrega</Title><Text>{formatDate(detailItem.dt_entrega)}</Text></div>
              <div><Title level={5}>Início de Uso</Title><Text>{formatDate(detailItem.dt_inicio_uso)}</Text></div>
              <div><Title level={5}>Origem</Title><Text>{detailItem.ds_tipo_origem ? ORIGEM_LABELS[detailItem.ds_tipo_origem] : '—'}</Text></div>
              <div><Title level={5}>Observações</Title><Text>{detailItem.ds_observacoes || '—'}</Text></div>
            </div>
            <Divider />
            <Title level={5}>Histórico de Status</Title>
            <Text>Clique em "Editar" para alterar o status e registrar o histórico.</Text>
          </Space>
        )}
      </Modal>
    </>
  )
}

function formatDate(dateStr: string | null) {
  return dateStr ? new Date(dateStr).toLocaleDateString('pt-BR') : '—'
}
