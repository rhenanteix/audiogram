import { useEffect, useState } from 'react'
import { Table, Button, Typography, App, Input, Modal, Form, Select } from 'antd'
import { PlusOutlined, ReloadOutlined } from '@ant-design/icons'
import {
  listarEmpresas,
  criarEmpresa,
  atualizarEmpresa,
  type Empresa,
  type EmpresaCreate,
} from '@/api/empresaService'

const { Title, Text } = Typography

export default function EmpresasPage() {
  const { notification, message } = App.useApp()
  const [items, setItems] = useState<Empresa[]>([])
  const [loading, setLoading] = useState(false)
  const [busca, setBusca] = useState('')
  const [modalAberto, setModalAberto] = useState(false)
  const [editando, setEditando] = useState<Empresa | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [form] = Form.useForm<EmpresaCreate>()

  const carregar = (termo = busca) => {
    setLoading(true)
    listarEmpresas(termo || undefined)
      .then(setItems)
      .catch(() => notification.error({ message: 'Erro ao carregar empresas.' }))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    carregar('')
  }, [])

  const abrirNovo = () => {
    setEditando(null)
    form.resetFields()
    form.setFieldsValue({ nr_grau_risco: 2 })
    setModalAberto(true)
  }

  const abrirEditar = (empresa: Empresa) => {
    setEditando(empresa)
    form.setFieldsValue({ ...empresa })
    setModalAberto(true)
  }

  const salvar = async (values: EmpresaCreate) => {
    setSalvando(true)
    try {
      if (editando) {
        await atualizarEmpresa(editando.id_empresa, values)
        message.success('Empresa atualizada.')
      } else {
        await criarEmpresa(values)
        message.success('Empresa criada.')
      }
      setModalAberto(false)
      carregar()
    } catch (err: unknown) {
      const detalhe = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail
      message.error(typeof detalhe === 'string' ? detalhe : 'Erro ao salvar empresa.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <Title level={3}>Empresas clientes</Title>
      <Text type="secondary">
        Empresas atendidas pela clínica. Cada trabalhador pertence a uma empresa.
      </Text>
      <div style={{ display: 'flex', gap: 8, margin: '16px 0' }}>
        <Input.Search
          placeholder="Buscar por razão social ou fantasia"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          onSearch={(v) => carregar(v)}
          style={{ maxWidth: 360 }}
          allowClear
        />
        <Button icon={<ReloadOutlined />} onClick={() => carregar()}>
          Atualizar
        </Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={abrirNovo}>
          Nova empresa
        </Button>
      </div>
      <Table<Empresa>
        rowKey="id_empresa"
        dataSource={items}
        loading={loading}
        pagination={{ pageSize: 20 }}
        columns={[
          { title: 'Razão social', dataIndex: 'nm_razao_social' },
          { title: 'Fantasia', dataIndex: 'nm_fantasia' },
          { title: 'CNPJ', dataIndex: 'ds_cnpj' },
          { title: 'CNAE', dataIndex: 'ds_cnae' },
          { title: 'Grau de risco', dataIndex: 'nr_grau_risco', width: 110 },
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
        title={editando ? 'Editar empresa' : 'Nova empresa'}
        open={modalAberto}
        onCancel={() => setModalAberto(false)}
        footer={null}
        destroyOnClose
      >
        <Form<EmpresaCreate>
          form={form}
          layout="vertical"
          onFinish={salvar}
          initialValues={{ nr_grau_risco: 2 }}
        >
          <Form.Item
            name="nm_razao_social"
            label="Razão social"
            rules={[{ required: true, message: 'Informe a razão social.' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="nm_fantasia" label="Nome fantasia">
            <Input />
          </Form.Item>
          <Form.Item
            name="ds_cnpj"
            label="CNPJ"
            rules={[
              {
                validator: (_, v) =>
                  !v || v.replace(/\D/g, '').length === 14
                    ? Promise.resolve()
                    : Promise.reject(new Error('CNPJ deve ter 14 dígitos.')),
              },
            ]}
          >
            <Input placeholder="00.000.000/0000-00" />
          </Form.Item>
          <Form.Item name="ds_cnae" label="CNAE">
            <Input />
          </Form.Item>
          <Form.Item
            name="nr_grau_risco"
            label="Grau de risco (NR-4)"
            rules={[{ required: true }]}
          >
            <Select
              options={[
                { value: 1, label: '1 — Risco mínimo' },
                { value: 2, label: '2 — Risco baixo' },
                { value: 3, label: '3 — Risco médio' },
                { value: 4, label: '4 — Risco alto' },
              ]}
            />
          </Form.Item>
          <Form.Item name="ds_email" label="E-mail">
            <Input type="email" />
          </Form.Item>
          <Form.Item name="ds_telefone" label="Telefone">
            <Input />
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
