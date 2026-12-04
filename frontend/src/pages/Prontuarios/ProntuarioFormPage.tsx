import { useEffect, useMemo, useState } from 'react'
import {
  App,
  Button,
  Card,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd'
import { SaveOutlined, FilePdfOutlined, CheckOutlined, ArrowLeftOutlined } from '@ant-design/icons'
import { useNavigate, useParams } from 'react-router-dom'
import dayjs from 'dayjs'
import {
  atualizarProntuario,
  buscarProntuarioPorId,
  criarProntuario,
  finalizarProntuario,
  gerarLaudoProntuario,
  TIPO_POR_SLUG,
  type ProntuarioResponse,
  type TipoProntuario,
} from '@/api/prontuarioService'
import { PRONTUARIO_CONFIGS, defaultBuildDados, type FieldDef } from './prontuarioConfig'

const { Title, Text } = Typography

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

function renderField(f: FieldDef) {
  switch (f.type) {
    case 'number':
      return <InputNumber style={{ width: '100%' }} placeholder={f.placeholder} />
    case 'date':
      return <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
    case 'select':
      return (
        <Select
          allowClear
          placeholder="—"
          options={(f.options ?? []).map((o) => ({ value: o, label: o }))}
        />
      )
    case 'radio':
      return (
        <Radio.Group>
          {(f.options ?? []).map((o) => (
            <Radio key={o} value={o}>
              {o}
            </Radio>
          ))}
        </Radio.Group>
      )
    case 'textarea':
      return <Input.TextArea rows={3} placeholder={f.placeholder} />
    default:
      return <Input placeholder={f.placeholder} />
  }
}

function flattenDados(d: Record<string, unknown> | null): Record<string, unknown> {
  if (!d) return {}
  const flat: Record<string, unknown> = { ...d }
  const fis = d.avaliacao_fisica as Record<string, unknown> | undefined
  if (fis) Object.assign(flat, fis)
  return flat
}

export default function ProntuarioFormPage() {
  const { notification } = App.useApp()
  const navigate = useNavigate()
  const { slug, id } = useParams()
  const tipo = (slug ? TIPO_POR_SLUG[slug] : undefined) as TipoProntuario | undefined
  const config = tipo ? PRONTUARIO_CONFIGS[tipo] : undefined
  const [form] = Form.useForm<Record<string, any>>()
  const [idExame, setIdExame] = useState<number | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const isFinalizado = status === 'FINALIZADO'

  const basePath = useMemo(() => (slug ? `/exames-clinicos/${slug}` : '/exames-clinicos'), [slug])

  useEffect(() => {
    if (!id || !tipo) return
    setLoading(true)
    buscarProntuarioPorId(Number(id))
      .then((exame: ProntuarioResponse) => {
        setIdExame(exame.id_exame)
        setStatus(exame.ds_status)
        const flat = flattenDados(exame.ds_dados)
        form.setFieldsValue({
          id_paciente: exame.id_paciente,
          nm_paciente: exame.nm_paciente ?? '',
          dt_nascimento: exame.dt_nascimento_paciente ? dayjs(exame.dt_nascimento_paciente) : null,
          id_atendimento: exame.id_atendimento,
          ...flat,
          observacoes: flat.observacoes ?? exame.ds_observacoes ?? '',
        })
      })
      .catch(() => notification.error({ message: 'Prontuário não encontrado.' }))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, tipo])

  if (!config || !tipo) {
    return (
      <div>
        <Title level={4}>Prontuário não encontrado</Title>
        <Button onClick={() => navigate('/exames-clinicos')}>Voltar</Button>
      </div>
    )
  }

  const buildPayload = (v: Record<string, unknown>) => {
    const build = config.buildDados ?? defaultBuildDados
    const dados = build(v)
    return {
      id_paciente: v.id_paciente as number,
      nm_paciente: v.nm_paciente as string,
      dt_nascimento_paciente: v.dt_nascimento ? (v.dt_nascimento as dayjs.Dayjs).format('YYYY-MM-DD') : null,
      id_atendimento: (v.id_atendimento as number) ?? null,
      ds_tipo: tipo,
      ds_observacoes: (v.observacoes as string) ?? null,
      ds_dados: dados,
    }
  }

  const salvar = async () => {
    let v: Record<string, unknown>
    try {
      v = await form.validateFields()
    } catch {
      return
    }
    setSaving(true)
    try {
      const exame = idExame
        ? await atualizarProntuario(idExame, buildPayload(v))
        : await criarProntuario(buildPayload(v))
      setIdExame(exame.id_exame)
      setStatus(exame.ds_status)
      notification.success({ message: 'Prontuário salvo.' })
      if (!id) navigate(`${basePath}/${exame.id_exame}`, { replace: true })
    } catch {
      notification.error({ message: 'Erro ao salvar o prontuário.' })
    } finally {
      setSaving(false)
    }
  }

  const finalizar = async () => {
    if (!idExame) {
      notification.warning({ message: 'Salve o prontuário antes de finalizar.' })
      return
    }
    try {
      const exame = await finalizarProntuario(idExame)
      setStatus(exame.ds_status)
      notification.success({ message: 'Prontuário finalizado.' })
    } catch {
      notification.error({ message: 'Erro ao finalizar.' })
    }
  }

  const gerarPdf = async () => {
    if (!idExame) {
      notification.warning({ message: 'Salve o prontuário antes de gerar o PDF.' })
      return
    }
    try {
      const blob = await gerarLaudoProntuario(idExame)
      baixarBlob(blob, `${slug}_${idExame}.pdf`)
      notification.success({ message: 'PDF gerado.' })
    } catch {
      notification.error({ message: 'Erro ao gerar o PDF.' })
    }
  }

  return (
    <div>
      <Space style={{ marginBottom: 12 }} wrap>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/exames-clinicos')}>
          Voltar
        </Button>
        <Title level={4} style={{ margin: 0 }}>
          {config.titulo}
        </Title>
        {status && (
          <Tag color={isFinalizado ? 'green' : 'orange'}>{isFinalizado ? 'Finalizado' : 'Rascunho'}</Tag>
        )}
      </Space>

      <Form form={form} layout="vertical" disabled={loading || isFinalizado}>
        <Card title="Identificação" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col xs={24} sm={12} md={6}>
              <Form.Item name="id_paciente" label="Prontuário do Paciente" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={10}>
              <Form.Item name="nm_paciente" label="Nome do Paciente" rules={[{ required: true }]}>
                <Input placeholder="Nome completo" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="dt_nascimento" label="Data de Nascimento">
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12} md={8}>
              <Form.Item name="id_atendimento" label="Atendimento">
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {config.sections.map((section) => (
          <Card key={section.title} title={section.title} style={{ marginBottom: 16 }}>
            <Row gutter={[16, 0]}>
              {section.fields.map((f) => (
                <Col key={f.name} xs={24} sm={12} md={f.span ?? 8}>
                  <Form.Item name={f.name} label={f.label} rules={f.required ? [{ required: true }] : undefined}>
                    {renderField(f)}
                  </Form.Item>
                </Col>
              ))}
            </Row>
          </Card>
        ))}
      </Form>

      <Space wrap>
        <Button type="primary" icon={<SaveOutlined />} loading={saving} onClick={salvar}>
          Salvar
        </Button>
        {!isFinalizado && idExame && (
          <Button icon={<CheckOutlined />} onClick={finalizar}>
            Finalizar
          </Button>
        )}
        {isFinalizado && (
          <Button icon={<FilePdfOutlined />} onClick={gerarPdf}>
            Gerar PDF
          </Button>
        )}
        <Text type="secondary">Preencha os campos e gere o prontuário em PDF.</Text>
      </Space>
    </div>
  )
}