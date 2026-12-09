import { Table, Tag, Button, Space, Tooltip, Popconfirm, Form, Select, Modal, Typography, message, Divider } from 'antd'
import { EditOutlined, DeleteOutlined, EyeOutlined, CopyOutlined, PlusOutlined } from '@ant-design/icons'
import { useState } from 'react'
import type { TriagemListResponse, TriagemResponse, TipoTriagem, StatusTriagem } from '@/types/triagem'
import TriagemForm from './TriagemForm'

const { Option } = Select
const { Title, Text } = Typography

const TIPO_LABELS: Record<TipoTriagem, string> = {
  EMISSOES_OTOACUSTICAS: 'Emissões Otoacústicas',
  REFLEXO_COCLEO_PALPEBRAL: 'Reflexo Cócleo-Palpebral',
  COMPORTAMENTO_AUDITIVO_INFANTIL: 'Comport. Auditivo Infantil',
  REPETICAO_PALAVRAS: 'Repetição de Palavras',
  TRIAGEM_CLINICA_MANUAL: 'Triagem Clínica Manual',
  OUTRO: 'Outro',
}

const STATUS_TAG_COLORS: Record<StatusTriagem, string> = {
  RASCUNHO: 'gray',
  FINALIZADA: 'green',
  CORRIGIDA: 'blue',
  ARQUIVADA: 'volcano',
}

interface TriagemListProps {
  idPaciente: number
  onRefresh: () => Promise<void>
  triagemService: any
}

export default function TriagemList({ idPaciente, onRefresh, triagemService }: TriagemListProps) {
  const [data, setData] = useState<TriagemListResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<TriagemListResponse | null>(null)
  const [isCorrecao, setIsCorrecao] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [detailItem, setDetailItem] = useState<TriagemResponse | null>(null)
  const [filters, setFilters] = useState({ fl_ativo: 1 })

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await triagemService.listByPaciente(idPaciente, filters.fl_ativo)
      setData(res)
    } catch (error) {
      message.error('Erro ao carregar triagens')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      if (isCorrecao) {
        await triagemService.corrigir(editingItem!.id_triagem, values)
        message.success('Correção criada com sucesso')
      } else if (editingItem) {
        await triagemService.update(editingItem.id_triagem, values)
        message.success('Triagem atualizada')
      } else {
        await triagemService.create(idPaciente, values)
        message.success('Triagem registrada')
      }
      setModalVisible(false)
      setEditingItem(null)
      setIsCorrecao(false)
      await onRefresh()
    } catch (error: any) {
      message.error(error.response?.data?.detail || 'Erro ao salvar')
    }
  }

  const handleOpenModal = (item?: TriagemListResponse, correcao = false) => {
    setEditingItem(item || null)
    setIsCorrecao(correcao)
    setModalVisible(true)
  }

  const handleCloseModal = () => {
    setModalVisible(false)
    setEditingItem(null)
    setIsCorrecao(false)
  }

  const handleViewDetail = async (item: TriagemListResponse) => {
    try {
      const res = await triagemService.getById(item.id_triagem)
      setDetailItem(res)
      setDetailVisible(true)
    } catch (error) {
      message.error('Erro ao carregar detalhes')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await triagemService.delete(id)
      message.success('Triagem arquivada')
      await onRefresh()
    } catch (error) {
      message.error('Erro ao arquivar')
    }
  }

  const columns = [
    {
      title: 'Data',
      dataIndex: 'dt_triagem',
      width: 160,
      render: (v: string) => new Date(v).toLocaleString('pt-BR'),
      sorter: true,
    },
    {
      title: 'Tipo',
      dataIndex: 'ds_tipo',
      width: 200,
      render: (v: TipoTriagem) => TIPO_LABELS[v] || v,
      sorter: true,
    },
    {
      title: 'Resultado Global',
      dataIndex: 'ds_resultado_global',
      width: 160,
      render: (v: string | undefined) => v || '—',
    },
    {
      title: 'Status',
      dataIndex: 'ds_status',
      width: 120,
      render: (v: StatusTriagem) => (
        <Tag color={STATUS_TAG_COLORS[v] || 'default'}>{v}</Tag>
      ),
      sorter: true,
      filters: [
        { text: 'Rascunho', value: 'RASCUNHO' },
        { text: 'Finalizada', value: 'FINALIZADA' },
        { text: 'Corrigida', value: 'CORRIGIDA' },
        { text: 'Arquivada', value: 'ARQUIVADA' },
      ],
      onFilter: (value: React.Key | boolean, record: TriagemListResponse) => record.ds_status === value,
    },
    {
      title: 'Ações',
      width: 180,
      fixed: 'right' as const,
      render: (_: any, record: TriagemListResponse) => (
        <Space>
          <Tooltip title="Visualizar">
            <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleViewDetail(record)} />
          </Tooltip>
          <Tooltip title="Editar">
            <Button type="text" icon={<EditOutlined />} size="small" onClick={() => handleOpenModal(record)} />
          </Tooltip>
          <Tooltip title="Criar Correção">
            <Button type="text" icon={<CopyOutlined />} size="small" onClick={() => handleOpenModal(record, true)} />
          </Tooltip>
          <Popconfirm title="Arquivar esta triagem?" onConfirm={() => handleDelete(record.id_triagem)} okText="Sim" cancelText="Não">
            <Button type="text" danger icon={<DeleteOutlined />} size="small">Arquivar</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      <Space style={{ marginBottom: 16 }} wrap>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => handleOpenModal()}>Nova Triagem</Button>
        <Form layout="inline" onFinish={(v) => { setFilters(v); loadData(); }}>
          <Form.Item name="fl_ativo" label="Mostrar" style={{ marginRight: 16 }}>
            <Select style={{ width: 140 }} placeholder="Status">
              <Option value={1}>Ativas</Option>
              <Option value={0}>Arquivadas</Option>
            </Select>
          </Form.Item>
        </Form>
      </Space>

      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        rowKey="id_triagem"
        pagination={{ pageSize: 10, showSizeChanger: true }}
        onChange={() => loadData()}
      />

      <Modal
        title={isCorrecao ? 'Criar Correção' : editingItem ? 'Editar Triagem' : 'Nova Triagem'}
        open={modalVisible}
        onCancel={handleCloseModal}
        width={700}
        destroyOnClose
      >
        <TriagemForm
          initialValues={editingItem || undefined}
          onFinish={handleSubmit}
          loading={loading}
          isCorrecao={isCorrecao}
          existingTriagem={editingItem as any}
        />
      </Modal>

      <Modal
        title="Detalhes da Triagem"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        width={800}
        destroyOnClose
      >
        {detailItem && (
          <Space direction="vertical" style={{ width: '100%' }} align="start">
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', width: '100%' }}>
              <div><Title level={5}>ID</Title><Text>{detailItem.id_triagem}</Text></div>
              <div><Title level={5}>Data</Title><Text>{new Date(detailItem.dt_triagem).toLocaleString('pt-BR')}</Text></div>
              <div><Title level={5}>Tipo</Title><Text>{TIPO_LABELS[detailItem.ds_tipo] || detailItem.ds_tipo}</Text></div>
              <div><Title level={5}>Status</Title><Text><Tag color={STATUS_TAG_COLORS[detailItem.ds_status]}>{detailItem.ds_status}</Tag></Text></div>
              <div><Title level={5}>Resultado Global</Title><Text>{detailItem.ds_resultado_global || '—'}</Text></div>
              <div><Title level={5}>Procedimento</Title><Text>{detailItem.ds_procedimento || '—'}</Text></div>
            </div>
            <Divider />
            {detailItem.ds_motivo && (
              <>
                <Title level={5}>Motivo / Contexto</Title>
                <Text>{detailItem.ds_motivo}</Text>
                <Divider />
              </>
            )}
            {detailItem.ds_resultado && (
              <>
                <Title level={5}>Resultados</Title>
                <Text>{detailItem.ds_resultado}</Text>
                <Divider />
              </>
            )}
            {detailItem.ds_observacoes && (
              <>
                <Title level={5}>Observações</Title>
                <Text>{detailItem.ds_observacoes}</Text>
                <Divider />
              </>
            )}
            {detailItem.id_exame_relacionado && (
              <>
                <Title level={5}>Exame Relacionado</Title>
                <Text>ID: {detailItem.id_exame_relacionado}</Text>
                <Divider />
              </>
            )}
            {detailItem.id_encaminhamento_gerado && (
              <>
                <Title level={5}>Encaminhamento Gerado</Title>
                <Text>ID: {detailItem.id_encaminhamento_gerado}</Text>
                <Divider />
              </>
            )}
            {detailItem.id_triagem_original && (
              <>
                <Title level={5}>Correção de</Title>
                <Text>Triagem ID: {detailItem.id_triagem_original}</Text>
                {detailItem.ds_motivo_correcao && (
                  <>
                    <Title level={5}>Motivo da Correção</Title>
                    <Text>{detailItem.ds_motivo_correcao}</Text>
                  </>
                )}
                <Divider />
              </>
            )}
          </Space>
        )}
      </Modal>
    </>
  )
}