import { useEffect, useState } from 'react'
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
  type ProntuarioResponse,
} from '@/api/prontuarioService'

const { Title, Text } = Typography

const ANAMNESE_DIRIGIDA: { chave: string; rotulo: string }[] = [
  { chave: 'tabagismo', rotulo: 'Tabagismo' },
  { chave: 'diabetes', rotulo: 'Diabetes' },
  { chave: 'vertigens', rotulo: 'Vertigens' },
  { chave: 'pat_digestivas', rotulo: 'Pat. Digestivas' },
  { chave: 'varizes', rotulo: 'Varizes' },
  { chave: 'pat_art', rotulo: 'Pat. Articulares' },
  { chave: 'hemorroidas', rotulo: 'Hemorróidas' },
  { chave: 'has', rotulo: 'HAS' },
  { chave: 'alteracao_coluna', rotulo: 'Alteração Coluna' },
  { chave: 'hernia', rotulo: 'Hérnia' },
  { chave: 'alergias', rotulo: 'Alergias' },
  { chave: 'etilismo', rotulo: 'Etilismo' },
  { chave: 'cefaleia', rotulo: 'Cefaléia' },
  { chave: 'epilepsia', rotulo: 'Epilepsia' },
  { chave: 'edema_mmii', rotulo: 'Edema MMII' },
  { chave: 'outros_sist', rotulo: 'Outros Sist.' },
  { chave: 'medicamentos', rotulo: 'Faz uso de Medicamentos' },
  { chave: 'gestacoes', rotulo: 'Gestações e Partos' },
]

interface FormValues {
  id_paciente: number
  nm_paciente: string
  dt_nascimento?: dayjs.Dayjs | null
  id_atendimento?: number | null
  altura?: string
  peso?: string
  imc?: string
  pressao?: string
  observacoes?: string
  [k: string]: any
}

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

export default function ProntuarioClinicoPage() {
  const { notification } = App.useApp()
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm<FormValues>()
  const [idExame, setIdExame] = useState<number | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const isFinalizado = status === 'FINALIZADO'

  useEffect(() => {
    if (!id) return
    setLoading(true)
    buscarProntuarioPorId(Number(id))
      .then((exame: ProntuarioResponse) => {
        setIdExame(exame.id_exame)
        setStatus(exame.ds_status)
        const d = (exame.ds_dados ?? {}) as Record<string, unknown>
        const fis = (d.avaliacao_fisica ?? {}) as Record<string, unknown>
        form.setFieldsValue({
          id_paciente: exame.id_paciente,
          nm_paciente: exame.nm_paciente ?? '',
          dt_nascimento: exame.dt_nascimento_paciente ? dayjs(exame.dt_nascimento_paciente) : null,
          id_atendimento: exame.id_atendimento,
          altura: fis.altura as string,
          peso: fis.peso as string,
          imc: fis.imc as string,
          pressao: fis.pressao as string,
          observacoes: (d.observacoes as string) ?? exame.ds_observacoes ?? '',
          ...Object.fromEntries(ANAMNESE_DIRIGIDA.map((i) => [i.chave, d[i.chave]])),
        })
      })
      .catch(() => notification.error({ message: 'Prontuário não encontrado.' }))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const buildPayload = (v: FormValues) => {
    const dados: Record<string, unknown> = {
      avaliacao_fisica: {
        altura: v.altura,
        peso: v.peso,
        imc: v.imc,
        pressao: v.pressao,
      },
      observacoes: v.observacoes ?? '',
    }
    for (const i of ANAMNESE_DIRIGIDA) {
      const val = v[i.chave]
      dados[i.chave] = val === true || val === 'Sim' ? 'Sim' : val === false || val === 'Não' ? 'Não' : val ?? null
    }
    return {
      id_paciente: v.id_paciente,
      nm_paciente: v.nm_paciente,
      dt_nascimento_paciente: v.dt_nascimento ? v.dt_nascimento.format('YYYY-MM-DD') : null,
      id_atendimento: v.id_atendimento ?? null,
      ds_tipo: 'PRONTUARIO_CLINICO' as const,
      ds_observacoes: v.observacoes ?? null,
      ds_dados: dados,
    }
  }

  const salvar = async () => {
    let v: FormValues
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
      if (!id) navigate(`/exames-clinicos/${exame.id_exame}`, { replace: true })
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
      baixarBlob(blob, `prontuario_clinico_${idExame}.pdf`)
      notification.success({ message: 'PDF gerado.' })
    } catch {
      notification.error({ message: 'Erro ao gerar o PDF.' })
    }
  }

  return (
    <div>
      <Space style={{ marginBottom: 12 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/exames-clinicos')}>
          Voltar
        </Button>
        <Title level={4} style={{ margin: 0 }}>
          Prontuário Clínico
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

        <Card title="Avaliação Física" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col xs={12} md={6}>
              <Form.Item name="altura" label="Altura">
                <Input placeholder="1.75" />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="peso" label="Peso">
                <Input placeholder="80" />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="imc" label="IMC">
                <Input placeholder="26.1" />
              </Form.Item>
            </Col>
            <Col xs={12} md={6}>
              <Form.Item name="pressao" label="Pressão Arterial">
                <Input placeholder="120/80" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Card title="Anamnese Dirigida" style={{ marginBottom: 16 }}>
          <Row gutter={[16, 0]}>
            {ANAMNESE_DIRIGIDA.map((i) => (
              <Col xs={24} sm={12} md={8} key={i.chave}>
                <Form.Item name={i.chave} label={i.rotulo}>
                  <Radio.Group>
                    <Radio value="Sim">Sim</Radio>
                    <Radio value="Não">Não</Radio>
                  </Radio.Group>
                </Form.Item>
              </Col>
            ))}
          </Row>
        </Card>

        <Card title="Observações" style={{ marginBottom: 16 }}>
          <Form.Item name="observacoes">
            <Input.TextArea rows={3} placeholder="Observações clínicas" />
          </Form.Item>
        </Card>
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