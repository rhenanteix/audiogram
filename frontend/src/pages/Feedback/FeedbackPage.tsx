import { useState } from 'react'
import { Card, Form, Input, Radio, Button, Typography, Space, message } from 'antd'
import {
  BugOutlined,
  BulbOutlined,
  ToolOutlined,
  GithubOutlined,
  WhatsAppOutlined,
} from '@ant-design/icons'
import { useAuth } from '@/contexts'
import { feedbackContent } from './content'
import './Feedback.css'

const { Title, Text, Paragraph } = Typography
const { TextArea } = Input

type FeedbackType = 'melhoria' | 'problema' | 'dica' | 'ideia'

interface FeedbackForm {
  tipo: FeedbackType
  titulo: string
  descricao: string
}

const TIPO_LABEL: Record<FeedbackType, string> = {
  melhoria: 'Melhoria',
  problema: 'Problema',
  dica: 'Dica',
  ideia: 'Ideia',
}

const TIPO_LABEL_GITHUB: Record<FeedbackType, string> = {
  melhoria: 'enhancement',
  problema: 'bug',
  dica: 'documentation',
  ideia: 'enhancement',
}

export default function FeedbackPage() {
  const { usuario, tenantSlug } = useAuth()
  const [form] = Form.useForm<FeedbackForm>()
  const [submitting, setSubmitting] = useState(false)

  const handleFinish = (values: FeedbackForm) => {
    setSubmitting(true)
    const titulo = values.titulo.trim()
    const descricao = values.descricao.trim()
    const body = [
      `**Tipo:** ${TIPO_LABEL[values.tipo]}`,
      '',
      '**Descrição:**',
      descricao,
      '',
      '---',
      `Enviado pelo Audiogram por ${usuario?.nm_usuario ?? 'Usuário'} (tenant: ${tenantSlug}).`,
    ].join('\n')

    const params = new URLSearchParams({
      title: titulo,
      body,
      labels: TIPO_LABEL_GITHUB[values.tipo],
    })
    const url = `${feedbackContent.issuesNewUrl}?${params.toString()}`

    window.open(url, '_blank', 'noopener,noreferrer')
    message.success('Abrimos o GitHub para você concluir o envio.')
    setSubmitting(false)
    form.resetFields()
  }

  return (
    <div className="feedback">
      <header className="feedback__head">
        <span className="feedback__badge">
          <BugOutlined /> Feedback
        </span>
        <Title level={2} className="feedback__title">
          {feedbackContent.titulo}
        </Title>
        <Text type="secondary" className="feedback__subtitle">
          {feedbackContent.subtitulo}
        </Text>
      </header>

      <div className="feedback__grid">
        <Card className="feedback__form-card" bordered={false}>
          <Form form={form} layout="vertical" requiredMark={false} onFinish={handleFinish}>
            <Form.Item
              label="Tipo"
              name="tipo"
              initialValue="melhoria"
              rules={[{ required: true, message: 'Selecione o tipo.' }]}
            >
              <Radio.Group buttonStyle="solid">
                <Radio.Button value="melhoria">
                  <BulbOutlined /> Melhoria
                </Radio.Button>
                <Radio.Button value="problema">
                  <BugOutlined /> Problema
                </Radio.Button>
                <Radio.Button value="dica">
                  <ToolOutlined /> Dica
                </Radio.Button>
                <Radio.Button value="ideia">
                  <BulbOutlined /> Ideia
                </Radio.Button>
              </Radio.Group>
            </Form.Item>

            <Form.Item
              label="Título"
              name="titulo"
              rules={[
                { required: true, message: 'Informe um título.' },
                { max: 120, message: 'Máximo de 120 caracteres.' },
              ]}
            >
              <Input placeholder="Resuma em uma frase" maxLength={120} showCount />
            </Form.Item>

            <Form.Item
              label="Descrição"
              name="descricao"
              rules={[
                { required: true, message: 'Descreva com detalhes.' },
                { max: 2000, message: 'Máximo de 2000 caracteres.' },
              ]}
            >
              <TextArea
                rows={6}
                placeholder="O que aconteceu? O que você gostaria de ver? Quanto mais detalhes, melhor."
                maxLength={2000}
                showCount
              />
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              icon={<GithubOutlined />}
              loading={submitting}
              block
            >
              Enviar para o GitHub
            </Button>
            <Paragraph className="feedback__hint">
              Ao continuar, o GitHub será aberto em uma nova aba com o texto preenchido. Basta
              revisar e confirmar o envio.
            </Paragraph>
          </Form>
        </Card>

        <Space direction="vertical" size={16} className="feedback__side">
          <Card className="feedback__support" bordered={false}>
            <Title level={5} className="feedback__support-title">
              <WhatsAppOutlined /> Suporte direto
            </Title>
            <Text type="secondary">
              Precisa de ajuda agora? Fale com a gente pelo WhatsApp.
            </Text>
            <Button
              type="primary"
              icon={<WhatsAppOutlined />}
              href={feedbackContent.whatsappUrl}
              target="_blank"
              block
              style={{ marginTop: 12 }}
            >
              Abrir WhatsApp
            </Button>
          </Card>

          <Card className="feedback__about" bordered={false}>
            <Title level={5}>Como funciona</Title>
            <ul className="feedback__steps">
              <li>Você descreve a melhoria, problema, dica ou ideia.</li>
              <li>Abriremos uma issue no GitHub do projeto.</li>
              <li>Acompanhe as entregas em <strong>Novidades</strong>.</li>
            </ul>
          </Card>
        </Space>
      </div>
    </div>
  )
}