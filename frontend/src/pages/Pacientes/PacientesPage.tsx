import { useEffect, useState } from 'react'
import { Table, Button, Tag, Space, Typography, App, Input, Modal, Form, Select, DatePicker } from 'antd'
import { PlusOutlined, EyeOutlined, ReloadOutlined, SearchOutlined, EditOutlined, DeleteOutlined, BookOutlined } from '@ant-design/icons'
import { useNavigate } from 'react-router-dom'
import dayjs from 'dayjs'
import {
  buscarPacientes,
  criarPaciente,
  atualizarPaciente,
  arquivarPaciente,
  type PacienteResponse,
  type PacienteCreate,
} from '@/api/pacienteService'
import posthog, { isPostHogConfigured } from '@/posthog'

const { Title, Text } = Typography

type TipoSexo = 'M' | 'F' | 'O'

const OPCOES_SEXO: { value: TipoSexo; label: string }[] = [
  { value: 'M', label: 'Masculino' },
  { value: 'F', label: 'Feminino' },
  { value: 'O', label: 'Outro' },
]

export default function PacientesPage() {
  const { notification } = App.useApp()
  const navigate = useNavigate()
  const [items, setItems] = useState<PacienteResponse[]>([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [busca, setBusca] = useState('')
  const [buscaDocumento, setBuscaDocumento] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [modalVisible, setModalVisible] = useState(false)
  const [editingPaciente, setEditingPaciente] = useState<PacienteResponse | null>(null)
  const [form] = Form.useForm()

  const carregar = (nmPaciente = busca, dsDocumento = buscaDocumento, p = page) => {
    setLoading(true)
    buscarPacientes({
      nm_paciente: nmPaciente || undefined,
      ds_documento: dsDocumento || undefined,
      skip: (p - 1) * pageSize,
      limit: pageSize,
    })
      .then((res) => {
        setItems(res.items)
        setTotal(res.total)
      })
      .catch(() => notification.error({ message: 'Erro ao carregar pacientes.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const abrirProntuario = (paciente: PacienteResponse) => {
    navigate(`/pacientes/${paciente.id_paciente}`)
  }

  const handleSearch = () => {
    setPage(1)
    if (isPostHogConfigured) {
      posthog.capture('patient_search_submitted', { termo: busca, documento: buscaDocumento })
    }
    carregar()
  }

  const handleCreate = () => {
    setEditingPaciente(null)
    form.resetFields()
    // Gera documento automático no estilo Aud-123 (número aleatório de 3 dígitos)
    const numero = Math.floor(100 + Math.random() * 900).toString()
    form.setFieldsValue({ ds_documento: `Aud-${numero}` })
    setModalVisible(true)
  }

  const handleEdit = (paciente: PacienteResponse) => {
    setEditingPaciente(paciente)
    form.setFieldsValue({
      nm_paciente: paciente.nm_paciente,
      dt_nascimento: paciente.dt_nascimento ? new Date(paciente.dt_nascimento) : null,
      ds_sexo: paciente.ds_sexo || '',
      ds_documento: paciente.ds_documento || '',
      ds_email: paciente.ds_email || '',
      ds_telefone: paciente.ds_telefone || '',
      ds_endereco: paciente.ds_endereco || '',
      ds_observacoes: paciente.ds_observacoes || '',
    })
    setModalVisible(true)
  }

  const handleSubmit = async (values: PacienteCreate) => {
    const payload: PacienteCreate = {
      nm_paciente: values.nm_paciente,
      dt_nascimento: values.dt_nascimento ? dayjs(values.dt_nascimento).format('YYYY-MM-DD') : undefined,
      ds_sexo: values.ds_sexo || undefined,
      ds_documento: values.ds_documento || undefined,
      ds_email: values.ds_email || undefined,
      ds_telefone: values.ds_telefone || undefined,
      ds_endereco: values.ds_endereco || undefined,
      ds_observacoes: values.ds_observacoes || undefined,
    }

    try {
      if (editingPaciente) {
        await atualizarPaciente(editingPaciente.id_paciente, payload)
        notification.success({ message: 'Paciente atualizado com sucesso.' })
      } else {
        await criarPaciente(payload)
        notification.success({ message: 'Paciente criado com sucesso.' })
      }
      if (isPostHogConfigured) {
        posthog.capture(editingPaciente ? 'patient_updated' : 'patient_created', {
          id_paciente: editingPaciente?.id_paciente,
        })
      }
      setModalVisible(false)
      carregar()
    } catch (error: any) {
      if (error.response?.status === 409 && error.response?.data?.paciente_existente) {
        const existente = error.response.data.paciente_existente
        Modal.confirm({
          title: 'Paciente já existe',
          content: (
            <>
              <p>Já existe um paciente com este documento:</p>
              <p><strong>{existente.nm_paciente}</strong> (nascido em {existente.dt_nascimento ? new Date(existente.dt_nascimento).toLocaleDateString('pt-BR') : 'data não informada'})</p>
              <p>Deseja abrir o prontuário deste paciente?</p>
            </>
          ),
          onOk: () => {
            navigate(`/pacientes/${existente.id_paciente}`)
            setModalVisible(false)
          },
          onCancel: () => {},
        })
      } else {
        notification.error({ message: error.response?.data?.detail || 'Erro ao salvar paciente.' })
      }
    }
  }

  const handleArchive = async (paciente: PacienteResponse) => {
    Modal.confirm({
      title: 'Arquivar paciente',
      content: `Deseja arquivar o paciente <strong>${paciente.nm_paciente}</strong>? Esta ação não pode ser desfeita se houver exames finalizados.`,
      onOk: async () => {
        try {
          await arquivarPaciente(paciente.id_paciente)
          notification.success({ message: 'Paciente arquivado.' })
          carregar()
        } catch (error: any) {
          notification.error({ message: error.response?.data?.detail || 'Erro ao arquivar paciente.' })
        }
      },
    })
  }

  const handleCancelModal = () => {
    setModalVisible(false)
    setEditingPaciente(null)
    form.resetFields()
  }

  const columns = [
    {
      title: 'Paciente',
      dataIndex: 'nm_paciente',
      key: 'nm_paciente',
      render: (v: string, r: PacienteResponse) => (
        <span style={{ cursor: 'pointer', color: '#1890ff' }} onClick={() => abrirProntuario(r)}>
          {v}
        </span>
      ),
    },
    {
      title: 'Nascimento',
      dataIndex: 'dt_nascimento',
      key: 'dt_nascimento',
      width: 120,
      render: (v: string | null) => (v ? new Date(v).toLocaleDateString('pt-BR') : <Text type="secondary">—</Text>),
    },
    {
      title: 'Sexo',
      dataIndex: 'ds_sexo',
      key: 'ds_sexo',
      width: 80,
      render: (v: string | null) => {
        const labels: Record<string, string> = { M: 'Masculino', F: 'Feminino', O: 'Outro' }
        return v ? labels[v] : <Text type="secondary">—</Text>
      },
    },
    {
      title: 'Documento',
      dataIndex: 'ds_documento',
      key: 'ds_documento',
      width: 150,
      render: (v: string | null) => v || <Text type="secondary">—</Text>,
    },
    {
      title: 'Contato',
      key: 'contato',
      width: 200,
      render: (_: unknown, r: PacienteResponse) => (
        <Space direction="vertical" align="start" size={2}>
          {r.ds_email && <Text type="secondary">{r.ds_email}</Text>}
          {r.ds_telefone && <Text type="secondary">{r.ds_telefone}</Text>}
          {!r.ds_email && !r.ds_telefone && <Text type="secondary">—</Text>}
        </Space>
      ),
    },
    {
      title: 'Exames',
      dataIndex: 'nr_exames',
      key: 'nr_exames',
      width: 80,
      align: 'center',
      render: (n: number) => <Tag color={n > 0 ? 'blue' : 'default'}>{n}</Tag>,
    },
    {
      title: 'Ações',
      key: 'acoes',
      width: 200,
      render: (_: unknown, r: PacienteResponse) => (
        <Space wrap>
          <Button size="small" type="primary" icon={<EyeOutlined />} onClick={() => abrirProntuario(r)}>
            Prontuário
          </Button>
          <Button size="small" icon={<EditOutlined />} onClick={() => handleEdit(r)}>
            Editar
          </Button>
          <Button size="small" danger icon={<BookOutlined />} onClick={() => handleArchive(r)}>
            Arquivar
          </Button>
          <Button size="small" danger icon={<DeleteOutlined />} onClick={() => handleArchive(r)}>
            Desativar
          </Button>
        </Space>
      ),
    },
  ]

  return (
    <div>
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Title level={4} style={{ margin: 0 }}>
          Pacientes
        </Title>
        <Space wrap>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleCreate}>
            Novo Paciente
          </Button>
          <Button icon={<ReloadOutlined />} onClick={() => carregar()}>
            Atualizar
          </Button>
        </Space>
      </Space>

      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }} wrap>
        <Space wrap style={{ flex: 1 }}>
          <Input.Search
            placeholder="Buscar por nome"
            allowClear
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            onSearch={handleSearch}
            enterButton={<SearchOutlined />}
            style={{ width: 280 }}
          />
          <Input.Search
            placeholder="Buscar por CPF/CNS"
            allowClear
            value={buscaDocumento}
            onChange={(e) => setBuscaDocumento(e.target.value)}
            onSearch={handleSearch}
            enterButton={<SearchOutlined />}
            style={{ width: 220 }}
          />
        </Space>
      </Space>

      <Table
        rowKey="id_paciente"
        columns={columns as never}
        dataSource={items}
        loading={loading}
        pagination={{
          current: page,
          pageSize,
          total,
          showSizeChanger: false,
          onChange: (p) => {
            setPage(p)
            carregar(busca, buscaDocumento, p)
          },
          onShowSizeChange: (p, ps) => {
            setPage(p)
            setPageSize(ps)
            carregar(busca, buscaDocumento, p)
          },
        }}
        locale={{ emptyText: 'Nenhum paciente encontrado.' }}
        scroll={{ x: 900 }}
      />
      <Text type="secondary" style={{ display: 'block', marginTop: 12 }}>
        Total de pacientes: {total}
      </Text>

      <Modal
        title={editingPaciente ? 'Editar Paciente' : 'Novo Paciente'}
        open={modalVisible}
        onCancel={handleCancelModal}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            ds_sexo: '',
          }}
        >
          <Form.Item name="nm_paciente" label="Nome completo" rules={[{ required: true, message: 'Informe o nome do paciente' }]}>
            <Input placeholder="Nome completo do paciente" />
          </Form.Item>
          <Form.Item name="dt_nascimento" label="Data de nascimento">
            <DatePicker
              picker="date"
              format="DD/MM/YYYY"
              placeholder="Selecione a data"
              showNow={false}
            />
          </Form.Item>
          <Form.Item name="ds_sexo" label="Sexo">
            <Select
              placeholder="Selecione"
              options={OPCOES_SEXO}
              allowClear
              showSearch
            />
          </Form.Item>
          <Form.Item name="ds_documento" label="CPF / CNS">
            <Input placeholder="Apenas números" maxLength={15} />
          </Form.Item>
          <Form.Item name="ds_email" label="E-mail">
            <Input placeholder="exemplo@email.com" type="email" />
          </Form.Item>
          <Form.Item name="ds_telefone" label="Telefone / WhatsApp">
            <Input placeholder="(XX) XXXXX-XXXX" maxLength={15} />
          </Form.Item>
          <Form.Item name="ds_endereco" label="Endereço">
            <Input.TextArea rows={2} placeholder="Endereço completo" />
          </Form.Item>
          <Form.Item name="ds_observacoes" label="Observações">
            <Input.TextArea rows={3} placeholder="Observações clínicas gerais" />
          </Form.Item>
          <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={handleCancelModal}>Cancelar</Button>
            <Button type="primary" htmlType="submit" loading={loading}>
              {editingPaciente ? 'Salvar alterações' : 'Criar paciente'}
            </Button>
          </Space>
        </Form>
      </Modal>
    </div>
  )
}