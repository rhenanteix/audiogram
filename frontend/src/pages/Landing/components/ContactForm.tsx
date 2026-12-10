import { useState } from 'react'
import { Modal, Form, Input, Select, Button, message } from 'antd'
import { MailOutlined, BankOutlined, UserOutlined } from '@ant-design/icons'
import { contatoService } from '@/api/contatoService'
import type { ContatoCreate } from '@/types/contato'
import type { ContactMode } from '../content'

const TAMANHO_CLINICA_OPCOES = [
  { label: 'Só eu', value: '1' },
  { label: '2 a 5 pessoas', value: '2-5' },
  { label: '6 a 20 pessoas', value: '6-20' },
  { label: '21 a 50 pessoas', value: '21-50' },
  { label: 'Mais de 50 pessoas', value: '50+' },
]

import { isEmailCorporativo } from '../emailCorporativo'

interface ContactFormProps {
  open: boolean
  mode?: ContactMode
  onClose: () => void
}

export default function ContactForm({ open, mode = 'trial', onClose }: ContactFormProps) {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)

  const isTrial = mode === 'trial'
  const title = isTrial ? 'Testar grátis' : 'Falar com nosso time'
  const subtitle = isTrial
    ? 'Comece seu teste grátis. Sem cartão de crédito.'
    : 'Conte um pouco sobre a sua clínica — nosso time responde em breve.'

  const onFinish = async (values: ContatoCreate) => {
    setLoading(true)
    try {
      await contatoService.criar(values)
      message.success('Recebemos seus dados! Entraremos em contato em breve.')
      form.resetFields()
      onClose()
    } catch (error: unknown) {
      const detail =
        (error as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
        'Erro ao enviar. Tente novamente.'
      message.error(detail)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      title={title}
      open={open}
      onCancel={onClose}
      footer={null}
      width={600}
      destroyOnClose
      centered
    >
      <p style={{ color: '#64748b', marginTop: 0 }}>{subtitle}</p>

      <div className="contact-form__notice">
        <strong>Feito para empresas. Use seu e-mail corporativo.</strong>
        <span>Não aceitamos e-mail pessoal (Gmail, Hotmail, Outlook e outros).</span>
      </div>

      <Form form={form} layout="vertical" onFinish={onFinish}>
        <Form.Item
          name="nm_primeiro_nome"
          label="Nome"
          required
          rules={[{ required: true, message: 'Informe seu nome' }]}
        >
          <Input
            prefix={<UserOutlined style={{ color: '#8b5cf6' }} />}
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
            prefix={<UserOutlined style={{ color: '#8b5cf6' }} />}
            placeholder="Seu sobrenome"
            autoComplete="family-name"
          />
        </Form.Item>

        <Form.Item
          name="ds_email"
          label="E-mail corporativo"
          required
          rules={[
            { required: true, message: 'Informe seu e-mail corporativo' },
            { type: 'email', message: 'E-mail inválido' },
            {
              validator: (_rule, value: string) =>
                !value || isEmailCorporativo(value)
                  ? Promise.resolve()
                  : Promise.reject(
                      new Error('Use seu e-mail corporativo — e-mail pessoal não é aceito.'),
                    ),
            },
          ]}
        >
          <Input
            prefix={<MailOutlined style={{ color: '#8b5cf6' }} />}
            placeholder="voce@suaclinica.com.br"
            autoComplete="email"
          />
        </Form.Item>

        <Form.Item
          name="ds_empresa"
          label="Clínica / Empresa"
          required
          rules={[{ required: true, message: 'Informe o nome da sua clínica ou empresa' }]}
        >
          <Input
            prefix={<BankOutlined style={{ color: '#8b5cf6' }} />}
            placeholder="Nome da clínica ou empresa"
            autoComplete="organization"
          />
        </Form.Item>

        <Form.Item
          name="ds_tamanho_empresa"
          label="Qual o tamanho da sua clínica?"
          required
          rules={[{ required: true, message: 'Selecione o tamanho da sua clínica' }]}
        >
          <Select
            placeholder="Selecione o tamanho da sua clínica"
            options={TAMANHO_CLINICA_OPCOES}
          />
        </Form.Item>

        <Form.Item name="ds_observacao" label="Observações">
          <Input.TextArea rows={3} placeholder="Observações (opcional)" />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block>
            Avançar
          </Button>
        </Form.Item>

        <div style={{ marginTop: 12, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
          Protegemos seus dados conforme nossa Política de Privacidade.
        </div>
      </Form>
    </Modal>
  )
}
