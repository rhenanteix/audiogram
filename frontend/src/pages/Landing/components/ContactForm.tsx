import { useState } from 'react'
import { Modal, Form, Input, Select, Button, message } from 'antd'
import { MailOutlined, BankOutlined } from '@ant-design/icons'
import { contatoService } from '@/api/contatoService'
import type { ContatoCreate } from '@/types/contato'

const TAMANHO_EMPRESA_OPCOES = [
  { label: '1 a 10 pessoas', value: '1-10' },
  { label: '11 a 50 pessoas', value: '11-50' },
  { label: '51 a 200 pessoas', value: '51-200' },
  { label: '201 a 500 pessoas', value: '201-500' },
  { label: 'Mais de 500 pessoas', value: '500+' },
]

interface ContactFormProps {
  open: boolean
  onClose: () => void
}

export default function ContactForm({ open, onClose }: ContactFormProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const onFinish = async (values: ContatoCreate) => {
    setLoading(true)
    try {
      await contatoService.criar(values)
      message.success('Mensagem enviada com sucesso! Entraremos em contato em breve.')
      form.resetFields()
      onClose()
    } catch (error: any) {
      const detail = error.response?.data?.detail || 'Erro ao enviar mensagem'
      message.error(detail)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title="Fale com nossa equipe"
      open={open}
      onCancel={onClose}
      footer={null}
      width={600}
      destroyOnClose
      centered
    >
      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="nm_primeiro_nome"
          label="Nome"
          required
          rules={[{ required: true, message: 'Informe seu nome' }]}
        >
          <Input
            prefix={<MailOutlined style={{ color: '#7aa2ff' }} />}
            placeholder="Seu nome"
            autoComplete="given-name"
          />
        </Form.Item>

        <Form.Item
          name="nm_sobrenome"
          label="Sobrenome"
          required
          rules={[{ required: true, message: 'Informe seu sobrenome' }]}
        >
          <Input
            prefix={<MailOutlined style={{ color: '#7aa2ff' }} />}
            placeholder="Seu sobrenome"
            autoComplete="family-name"
          />
        </Form.Item>

        <Form.Item
          name="ds_email"
          label="E-mail"
          required
          rules={[
            { required: true, message: 'Informe seu e-mail' },
            { type: 'email', message: 'E-mail inválido' },
          ]}
        >
          <Input
            prefix={<MailOutlined style={{ color: '#7aa2ff' }} />}
            placeholder="seu@email.com"
            autoComplete="email"
          />
        </Form.Item>

        <Form.Item
          name="ds_empresa"
          label="Empresa"
          rules={[]}
        >
          <Input
            prefix={<BankOutlined style={{ color: '#7aa2ff' }} />}
            placeholder="Nome da empresa (opcional)"
            autoComplete="organization"
          />
        </Form.Item>

        <Form.Item
          name="ds_tamanho_empresa"
          label="Tamanho da empresa"
        >
          <Select
            placeholder="Selecione o tamanho da empresa"
            options={TAMANHO_EMPRESA_OPCOES}
            allowClear
          />
        </Form.Item>

        <Form.Item
          name="ds_observacao"
          label="Observações"
          extra="Conte um pouco sobre sua clínica ou como podemos ajudar"
        >
          <Input.TextArea rows={4} placeholder="Observações (opcional)" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            Enviar mensagem
          </Button>
        </Form.Item>

        <div style={{ marginTop: 12, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
          Protegemos seus dados conforme nossa <a href="#" style={{ color: '#7aa2ff' }}>Política de Privacidade</a>.
        </div>
      </Form>
    </Modal>
  )
}
