import { Table, Tag, Button, Space, Tooltip, Popconfirm, Form, Select, Modal, Typography, message, Card, Row, Col, Statistic, Badge, Descriptions, Empty } from 'antd'
import { EditOutlined, DeleteOutlined, EyeOutlined, CopyOutlined, PlusOutlined, DownloadOutlined, FilterOutlined, ReloadOutlined, WarningOutlined } from '@ant-design/icons'
import { useState, useEffect } from 'react'
import type { ImitanciometriaListResponse, ImitanciometriaResponse, TipoImitanciometria, EstadoMedida, Lateralidade } from '@/types/imitanciometria'
import ImitanciometriaForm from './ImitanciometriaForm'
import type { SortOrder } from 'antd/es/table/interface'

const { Option } = Select
const { Title, Text } = Typography

const TIPO_LABELS: Record<TipoImitanciometria, string> = {
  TIMPANOMETRIA: 'Timpanometria',
  REFLEXOS_ACUSTICOS: 'Reflexos Acústicos',
}

const ESTADO_LABELS: Record<EstadoMedida, string> = {
  REALIZADO: 'Realizado',
  NAO_REALIZADO: 'Não Realizado',
  IMPEDIDO: 'Impedido',
  INCOMPATIVEL: 'Incompatível',
  NAO_MENSURAVEL: 'Não Mensurável',
  AUSENTE: 'Ausente',
}

const STATUS_TAG_COLORS: Record<string, string> = {
  RASCUNHO: 'gray',
  FINALIZADA: 'green',
  CORRIGIDA: 'blue',
  ARQUIVADA: 'volcano',
}

const STATUS_ICONS: Record<string, React.ReactNode> = {
  RASCUNHO: <Badge status="default" text="Rascunho" />,
  FINALIZADA: <Badge status="success" text="Finalizada" />,
  CORRIGIDA: <Badge status="processing" text="Corrigida" />,
  ARQUIVADA: <Badge status="error" text="Arquivada" />,
}

interface ImitanciometriaListProps {
  idPaciente: number
  onRefresh: () => Promise<void>
  imitanciometriaService: any
}

export default function ImitanciometriaList({ idPaciente, onRefresh, imitanciometriaService }: ImitanciometriaListProps) {
  const [data, setData] = useState<ImitanciometriaListResponse[]>([])
  const [loading, setLoading] = useState(false)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingItem, setEditingItem] = useState<ImitanciometriaListResponse | null>(null)
  const [isCorrecao, setIsCorrecao] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [detailItem, setDetailItem] = useState<ImitanciometriaResponse | null>(null)
  const [filters, setFilters] = useState({ fl_ativo: 1, ds_tipo: '' })

  const loadData = async () => {
    setLoading(true)
    try {
      const res = await imitanciometriaService.listByPaciente(idPaciente, filters.fl_ativo)
      setData(res)
    } catch (error) {
      message.error('Erro ao carregar imitanciometrias')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPaciente, filters.fl_ativo, filters.ds_tipo])

  const handleSubmit = async (values: any) => {
    try {
      if (isCorrecao) {
        await imitanciometriaService.corrigir(editingItem!.id_imitanciometria, values)
        message.success('Correção criada com sucesso')
      } else if (editingItem) {
        await imitanciometriaService.update(editingItem.id_imitanciometria, values)
        message.success('Imitanciometria atualizada')
      } else {
        await imitanciometriaService.create(idPaciente, values)
        message.success('Imitanciometria registrada')
      }
      setModalVisible(false)
      setEditingItem(null)
      setIsCorrecao(false)
      await onRefresh()
    } catch (error: any) {
      message.error(error.response?.data?.detail || 'Erro ao salvar')
    }
  }

  const handleOpenModal = (item?: ImitanciometriaListResponse, correcao = false) => {
    setEditingItem(item || null)
    setIsCorrecao(correcao)
    setModalVisible(true)
  }

  const handleCloseModal = () => {
    setModalVisible(false)
    setEditingItem(null)
    setIsCorrecao(false)
  }

  const handleViewDetail = async (item: ImitanciometriaListResponse) => {
    try {
      const res = await imitanciometriaService.getById(item.id_imitanciometria)
      setDetailItem(res)
      setDetailVisible(true)
    } catch (error) {
      message.error('Erro ao carregar detalhes')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await imitanciometriaService.delete(id)
      message.success('Imitanciometria arquivada')
      await onRefresh()
    } catch (error) {
      message.error('Erro ao arquivar')
    }
  }

  const handleTableChange = (_pagination: any, _filters: any, sorter: any) => {
    // Could be used for server-side sorting if needed
    if (sorter.field) {
      console.log('Sort:', sorter.field, sorter.order)
    }
  }

  const getStatusStats = () => {
    const total = data.length
    const finalizadas = data.filter(d => d.ds_status === 'FINALIZADA').length
    const rascunho = data.filter(d => d.ds_status === 'RASCUNHO').length
    const corrigida = data.filter(d => d.ds_status === 'CORRIGIDA').length
    const timpanometrias = data.filter(d => d.ds_tipo === 'TIMPANOMETRIA').length
    const reflexos = data.filter(d => d.ds_tipo === 'REFLEXOS_ACUSTICOS').length
    return { total, finalizadas, rascunho, corrigida, timpanometrias, reflexos }
  }

  const stats = getStatusStats()

  const columns = [
    {
      title: 'Data/Hora',
      dataIndex: 'dt_imitanciometria',
      width: 170,
      render: (v: string) => <Text code>{new Date(v).toLocaleString('pt-BR')}</Text>,
      sorter: true,
      sortDirections: ['descend', 'ascend'] as SortOrder[],
    },
    {
      title: 'Tipo',
      dataIndex: 'ds_tipo',
      width: 160,
      render: (v: TipoImitanciometria) => (
        <Space>
          <Badge status={v === 'TIMPANOMETRIA' ? 'processing' : 'success'} text={TIPO_LABELS[v] || v} />
        </Space>
      ),
      sorter: true,
      filters: [
        { text: 'Timpanometria', value: 'TIMPANOMETRIA' },
        { text: 'Reflexos Acústicos', value: 'REFLEXOS_ACUSTICOS' },
      ],
      onFilter: (value: React.Key | boolean, record: ImitanciometriaListResponse) => record.ds_tipo === value,
    },
    {
      title: 'Status',
      dataIndex: 'ds_status',
      width: 120,
      render: (v: string) => STATUS_ICONS[v] || <Tag color={STATUS_TAG_COLORS[v] || 'default'}>{v}</Tag>,
      sorter: true,
      filters: [
        { text: 'Finalizada', value: 'FINALIZADA' },
        { text: 'Rascunho', value: 'RASCUNHO' },
        { text: 'Corrigida', value: 'CORRIGIDA' },
        { text: 'Arquivada', value: 'ARQUIVADA' },
      ],
      onFilter: (value: React.Key | boolean, record: ImitanciometriaListResponse) => record.ds_status === value,
    },
    {
      title: 'Equipamento',
      dataIndex: 'id_equipamento',
      width: 100,
      render: (v: number | null) => v ? <Text code>#{v}</Text> : <Text type="secondary">—</Text>,
    },
    {
      title: 'Cond. Meato',
      dataIndex: 'cond_meato',
      width: 180,
      render: (_: any, record: ImitanciometriaListResponse) => (
        <Space direction="vertical" size={2} style={{ lineHeight: 1.5 }}>
          <span>OD: <strong>{record.ds_condicao_meato_od || '—'}</strong></span>
          <span>OE: <strong>{record.ds_condicao_meato_oe || '—'}</strong></span>
        </Space>
      ),
    },
    {
      title: 'Medidas',
      dataIndex: 'medidas_count',
      width: 80,
      render: (_: any, record: ImitanciometriaListResponse) => (
        <Badge count={record.medidas?.length || 0} showZero style={{ verticalAlign: 'middle' }} />
      ),
    },
    {
      title: 'Ações',
      width: 180,
      fixed: 'right' as const,
      render: (_: any, record: ImitanciometriaListResponse) => (
        <Space>
          <Tooltip title="Visualizar detalhes">
            <Button type="text" icon={<EyeOutlined />} size="small" onClick={() => handleViewDetail(record)} />
          </Tooltip>
          <Tooltip title="Editar">
            <Button type="text" icon={<EditOutlined />} size="small" onClick={() => handleOpenModal(record)} />
          </Tooltip>
          <Tooltip title="Criar Correção">
            <Button type="text" icon={<CopyOutlined />} size="small" onClick={() => handleOpenModal(record, true)} />
          </Tooltip>
          <Popconfirm title="Arquivar esta imitanciometria?" description="Esta ação pode ser desfeita posteriormente." onConfirm={() => handleDelete(record.id_imitanciometria)} okText="Sim, arquivar" cancelText="Cancelar">
            <Button type="text" danger icon={<DeleteOutlined />} size="small">Arquivar</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <>
      {/* Header com Stats */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total"
              value={stats.total}
              prefix={<FilterOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ fontSize: 28 }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Finalizadas"
              value={stats.finalizadas}
              prefix={<DownloadOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ fontSize: 28, color: '#52c41a' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Timpanometrias"
              value={stats.timpanometrias}
              prefix={<EyeOutlined style={{ color: '#1890ff' }} />}
              valueStyle={{ fontSize: 28, color: '#1890ff' }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Reflexos Acústicos"
              value={stats.reflexos}
              prefix={<CopyOutlined style={{ color: '#722ed1' }} />}
              valueStyle={{ fontSize: 28, color: '#722ed1' }}
            />
          </Card>
        </Col>
      </Row>

      {/* Toolbar */}
      <Card style={{ marginBottom: 16 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} md={8}>
            <Space wrap>
              <Button type="primary" icon={<PlusOutlined />} size="large" onClick={() => handleOpenModal()}>
                Nova Imitanciometria
              </Button>
              <Button icon={<ReloadOutlined />} onClick={loadData} disabled={loading} />
            </Space>
          </Col>
          <Col xs={24} sm={12} md={16} style={{ textAlign: 'right' }}>
            <Form layout="inline" onFinish={(v) => { setFilters(v); loadData(); }}>
              <Space wrap size={12}>
                <Form.Item name="fl_ativo" label="Status" style={{ marginRight: 8, verticalAlign: 'bottom' }}>
                  <Select style={{ width: 140 }} placeholder="Todos">
                    <Option value={1}>Ativas</Option>
                    <Option value={0}>Arquivadas</Option>
                  </Select>
                </Form.Item>
                <Form.Item name="ds_tipo" label="Tipo" style={{ marginRight: 8, verticalAlign: 'bottom' }}>
                  <Select style={{ width: 180 }} placeholder="Todos os tipos">
                    <Option value="TIMPANOMETRIA">Timpanometria</Option>
                    <Option value="REFLEXOS_ACUSTICOS">Reflexos Acústicos</Option>
                  </Select>
                </Form.Item>
              </Space>
            </Form>
          </Col>
        </Row>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={data}
          loading={loading}
          rowKey="id_imitanciometria"
          pagination={{ pageSize: 10, showSizeChanger: true, showTotal: (total) => `Total: ${total}` }}
          onChange={handleTableChange}
          sortDirections={['descend', 'ascend']}
          rowClassName={(record: ImitanciometriaListResponse) => record.ds_status === 'ARQUIVADA' ? 'table-row-archived' : ''}
          locale={{ emptyText: 'Nenhuma imitanciometria encontrada' }}
        />
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        title={isCorrecao ? 'Criar Correção' : editingItem ? 'Editar Imitanciometria' : 'Nova Imitanciometria'}
        open={modalVisible}
        onCancel={handleCloseModal}
        width={1100}
        destroyOnClose
        maskClosable={false}
        footer={null}
      >
        <ImitanciometriaForm
          initialValues={editingItem || undefined}
          onFinish={handleSubmit}
          loading={loading}
          isCorrecao={isCorrecao}
          existingImitanciometria={editingItem as any}
        />
      </Modal>

      {/* Detail Modal */}
      <Modal
        title="Detalhes da Imitanciometria"
        open={detailVisible}
        onCancel={() => setDetailVisible(false)}
        width={1000}
        destroyOnClose
        maskClosable={false}
      >
        {detailItem && (
          <Space direction="vertical" style={{ width: '100%' }} align="start" size={16}>
            {/* Header Info */}
            <Card style={{ width: '100%' }}>
              <Row gutter={[16, 16]}>
                <Col xs={24} sm={12} lg={6}>
                  <Descriptions title="Identificação" column={1} size="small" layout="vertical">
                    <Descriptions.Item label="ID">{detailItem.id_imitanciometria}</Descriptions.Item>
                    <Descriptions.Item label="Data/Hora">{new Date(detailItem.dt_imitanciometria).toLocaleString('pt-BR')}</Descriptions.Item>
                    <Descriptions.Item label="Tipo">
                      <Badge status={detailItem.ds_tipo === 'TIMPANOMETRIA' ? 'processing' : 'success'} text={TIPO_LABELS[detailItem.ds_tipo] || detailItem.ds_tipo} />
                    </Descriptions.Item>
                    <Descriptions.Item label="Status">
                      <Badge status={detailItem.ds_status === 'FINALIZADA' ? 'success' : detailItem.ds_status === 'RASCUNHO' ? 'default' : detailItem.ds_status === 'CORRIGIDA' ? 'processing' : 'error'} text={detailItem.ds_status} />
                    </Descriptions.Item>
                  </Descriptions>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Descriptions title="Equipamento" column={1} size="small" layout="vertical">
                    <Descriptions.Item label="Equipamento">{detailItem.id_equipamento ? `#${detailItem.id_equipamento}` : '—'}</Descriptions.Item>
                    <Descriptions.Item label="Calibração">{detailItem.ds_calibracao || '—'}</Descriptions.Item>
                  </Descriptions>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Descriptions title="Cond. Meato" column={1} size="small" layout="vertical">
                    <Descriptions.Item label="OD">{detailItem.ds_condicao_meato_od || '—'}</Descriptions.Item>
                    <Descriptions.Item label="OE">{detailItem.ds_condicao_meato_oe || '—'}</Descriptions.Item>
                  </Descriptions>
                </Col>
                <Col xs={24} sm={12} lg={6}>
                  <Descriptions title="Referências" column={1} size="small" layout="vertical">
                    <Descriptions.Item label="Triagem Relacionada">{detailItem.id_triagem_relacionada ? `#${detailItem.id_triagem_relacionada}` : '—'}</Descriptions.Item>
                    <Descriptions.Item label="Exame Relacionado">{detailItem.id_exame_relacionado ? `#${detailItem.id_exame_relacionado}` : '—'}</Descriptions.Item>
                  </Descriptions>
                </Col>
              </Row>
            </Card>

            {/* Observações */}
            {detailItem.ds_observacoes && (
              <Card style={{ width: '100%' }}>
                <Title level={5}>Observações Gerais</Title>
                <Text style={{ whiteSpace: 'pre-wrap' }}>{detailItem.ds_observacoes}</Text>
              </Card>
            )}

            {/* Medidas */}
            <Card style={{ width: '100%' }}>
              <Title level={5}>Medidas ({detailItem.medidas.length})</Title>
              {detailItem.medidas.length > 0 ? (
                <Table
                  columns={[
                    { title: 'Tipo', dataIndex: 'ds_tipo_avaliacao', width: 140, render: (v: TipoImitanciometria) => <Badge status={v === 'TIMPANOMETRIA' ? 'processing' : 'success'} text={TIPO_LABELS[v] || v} /> },
                    { title: 'Lateralidade', dataIndex: 'ds_lateralidade', width: 100, render: (v: Lateralidade) => <Tag color={v === 'OD' ? 'cyan' : 'magenta'}>{v}</Tag> },
                    { title: 'Pressão Pico (daPa)', dataIndex: 'nr_pressao_pico', width: 130, render: (v: number | null) => v !== null ? `${v.toFixed(1)}` : '—' },
                    { title: 'Compliance (ml/mmho)', dataIndex: 'nr_compliance', width: 140, render: (v: number | null) => v !== null ? `${v.toFixed(2)}` : '—' },
                    { title: 'Vol. Equiv. (ml)', dataIndex: 'nr_volume_equivalente', width: 120, render: (v: number | null) => v !== null ? `${v.toFixed(2)}` : '—' },
                    { title: 'Gradiente (daPa)', dataIndex: 'nr_gradiente', width: 120, render: (v: number | null) => v !== null ? `${v.toFixed(1)}` : '—' },
                    { title: 'Classif. Curva', dataIndex: 'ds_classificacao_curva', width: 110, render: (v: string | null) => v || '—' },
                    { title: 'Freq. (Hz)', dataIndex: 'nr_frequencia', width: 90, render: (v: number | null) => v ? `${v}` : '—' },
                    { title: 'Nível (dB HL)', dataIndex: 'nr_nivel_db', width: 100, render: (v: number | null) => v !== null ? `${v}` : '—' },
                    { title: 'Tipo Reflexo', dataIndex: 'ds_tipo_reflexo', width: 120, render: (v: string | null) => v || '—' },
                    { title: 'Estado', dataIndex: 'ds_estado', width: 120, render: (v: EstadoMedida) => <Tag color={v === 'REALIZADO' ? 'green' : v === 'NAO_REALIZADO' ? 'gray' : v === 'IMPEDIDO' ? 'volcano' : 'default'}>{ESTADO_LABELS[v] || v}</Tag> },
                    { title: 'Obs.', dataIndex: 'ds_observacoes', width: 150, render: (v: string | null) => v || '—' },
                  ]}
                  dataSource={detailItem.medidas}
                  rowKey="id_medida"
                  pagination={false}
                  bordered
                  size="small"
                  scroll={{ x: 1400 }}
                />
              ) : (
                <Empty description="Nenhuma medida registrada" style={{ padding: 32 }} />
              )}
            </Card>

            {/* Correção info */}
            {detailItem.id_imitanciometria_original && (
              <Card style={{ width: '100%', borderColor: '#faad14' }}>
                <Title level={5}><WarningOutlined /> Informações da Correção</Title>
                <Descriptions column={1} size="small" layout="vertical">
                  <Descriptions.Item label="Correção de">Imitanciometria ID: #{detailItem.id_imitanciometria_original}</Descriptions.Item>
                  {detailItem.ds_motivo_correcao && (
                    <Descriptions.Item label="Motivo da Correção">
                      <Text style={{ whiteSpace: 'pre-wrap' }}>{detailItem.ds_motivo_correcao}</Text>
                    </Descriptions.Item>
                  )}
                </Descriptions>
              </Card>
            )}
          </Space>
        )}
      </Modal>
    </>
  )
}