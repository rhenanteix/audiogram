import { useEffect, useState } from 'react'
import { Table, Button, Typography, App, Input, Modal, Form, Select } from 'antd'
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import {
  listarTrabalhadores,
  criarTrabalhador,
  atualizarTrabalhador,
  type Trabalhador,
  type TrabalhadorCreate,
} from '@/api/trabalhadorService'
import { listarEmpresas, type Empresa } from '@/api/empresaService'

const { Title, Text } = Typography

export default function TrabalhadoresPage() {
  const { notification, message } = App.useApp()
  const [items, setItems] = useState<Trabalhador[]>([])
  const [empresas, setEmpresas] = useState<Empresa[]>([])
  const [loading, setLoading] = useState(false)
  const [busca, setBusca] = useState('')
  const [filtroEmpresa, setFiltroEmpresa] = useState<number | undefined>(undefined)
  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState<Trabalhador | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [form] = Form.useForm<TrabalhadorCreate>()

  const nomeEmpresa = (id: number) => {
    const e = empresas.find((x) => x.id_empresa === id)
    return e ? e.nm_fantasia || e.nm_razao_social : `#${id}`
  }

  const carregar = (termo = busca, idEmpresa = filtroEmpresa) => {
    setLoading(true)
    listarTrabalhadores({ busca: termo || undefined, id_empresa: idEmpresa })
      .then(setItems)
      .catch(() => notification.error({ message: 'Erro ao carregar trabalhadores.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    listarEmpresas().then(setEmpresas).catch(() => undefined)
    carregar('', undefined)
  }, [])

  const abrirNovo = () => {
    setEditando(null)
    form.resetFields()
    setModalAberto(true)
  }

  const abrirEditar = (trab: Trabalhador) => {
    setEditando(trab)
    form.setFieldsValue({ ...trab })
    setModalAberto(true)
  }

  const salvar = async (values: TrabalhadorCreate) => {
    setSalvando(true)
    try {
      if (editando) {
        await atualizarTrabalhador(editando.id_trabalhador, values)
        message.success('Trabalhador atualizado.')
      } else {
        await criarTrabalhador(values)
        message.success('Trabalhador criado.')
      }
      setModalAberto(false)
      carregar()
    } catch (err: unknown) {
      const detalhe = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail
      message.error(typeof detalhe === 'string' ? detalhe : 'Erro ao salvar trabalhador.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Trabalhadores</Title>
      <Text type="secondary">
        Trabalhadores das empresas clientes. O CPF é único por clínica.
      </Text>
      <div style={{ display: 'flex', gap: 8, margin: '16px 0', flexWrap: 'wrap' }}>
        <Input.Search
          placeholder="Buscar por nome"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          onSearch={(v) => carregar(v)}
          style={{ maxWidth: 300 }}
          allowClear
        />
        <Select
          placeholder="Todas as empresas"
          allowClear
          style={{ minWidth: 220 }}
          value={filtroEmpresa}
          onChange={(v) => {
            setFiltroEmpresa(v)
            carregar(busca, v)
          }}
          options={empresas.map((e) => ({
            value: e.id_empresa,
            label: e.nm_fantasia || e.nm_razao_social,
          }))}
        />
        <Button icon={<ReloadOutlined />} onClick={() => carregar()}>
          Atualizar
        </Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={abrirNovo}>
          Novo trabalhador
        </Button>
      </div>
      <Table<Trabalhador>
        rowKey="id_trabalhador"
        dataSource={items}
        loading={loading}
        pagination={{ pageSize: 20 }}
        columns={[
          { title: 'Nome', dataIndex: 'nm_trabalhador' },
          { title: 'CPF', dataIndex: 'ds_cpf' },
          { title: 'Função', dataIndex: 'ds_funcao' },
          { title: 'Setor', dataIndex: 'ds_setor' },
          {
            title: 'Empresa',
            dataIndex: 'id_empresa',
            render: (id: number) => nomeEmpresa(id),
          },
          {
            title: 'Ações',
            render: (_, record) => (
              <Button type="link" onClick={() => abrirEditar(record)}>
                Editar
              </Button>
            ),
          },
        ]}
      />
      <Modal
        title={editando ? 'Editar trabalhador' : 'Novo trabalhador'}
        open={modalAberto}
        onCancel={() => setModalAberto(false)}
        footer={null}
        destroyOnClose
      >
        <Form<TrabalhadorCreate>
          form={form}
          layout="vertical"
          onFinish={salvar}
        >
          <Form.Item
            name="id_empresa"
            label="Empresa"
            rules={[{ required: true, message: 'Escolha a empresa.' }]}
          >
            <Select
              placeholder="Selecione a empresa"
              options={empresas.map((e) => ({
                value: e.id_empresa,
                label: e.nm_fantasia || e.nm_razao_social,
              }))}
            />
          </Form.Item>
          <Form.Item
            name="nm_trabalhador"
            label="Nome completo"
            rules={[{ required: true, message: 'Informe o nome.' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="ds_cpf"
            label="CPF"
            rules={[
              { required: true, message: 'Informe o CPF.' },
              {
                validator: (_, v) =>
                  !v || v.replace(/\D/g, '').length === 11
                    ? Promise.resolve()
                    : Promise.reject(new Error('CPF deve ter 11 dígitos.')),
              },
            ]}
          >
            <Input placeholder="000.000.000-00" />
          </Form.Item>
          <Form.Item name="dt_nascimento" label="Data de nascimento">
            <Input type="date" />
          </Form.Item>
          <Form.Item name="ds_funcao" label="Função">
            <Input />
          </Form.Item>
          <Form.Item name="ds_setor" label="Setor">
            <Input />
          </Form.Item>
          <Form.Item name="dt_admissao" label="Data de admissão">
            <Input type="date" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={salvando} block>
              Salvar
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  )
}