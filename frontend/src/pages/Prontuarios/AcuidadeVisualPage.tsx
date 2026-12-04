import { useEffect, useState } from 'react'
import {
  App,
  Button,
  Card,
  Col,
  Collapse,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Row,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd'
import {
  SaveOutlined,
  FilePdfOutlined,
  CheckOutlined,
  ArrowLeftOutlined,
  EyeOutlined,
  ProfileOutlined,
} from '@ant-design/icons'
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

const VALORES_ACUIDADE = ['20/20', '20/25', '20/30', '20/40', '20/50', '20/70', '20/100', '20/200']
const TIPOS_EXAME = ['Admissional', 'Periódico', 'Demissional', 'Retorno ao Trabalho', 'Mudança de Função']
const CAMPO_OPCOES = ['Normal (140)', 'Alterado']
const CROMATICA_OPCOES = ['Sem Alteração', 'Alterado']
const ESTEREOSCOPICA_OPCOES = ['Normal (Identifica 3 pontos)', 'Alterado']
const OFUSCAMENTO_OPCOES = ['1s', '2s', '3s']

interface FormValues {
  id_paciente: number
  nm_paciente: string
  dt_nascimento?: dayjs.Dayjs | null
  id_atendimento?: number | null
  tipo_exame?: string
  od_sem?: string
  od_com?: string
  oe_sem?: string
  oe_com?: string
  od_nasal?: string
  od_temporal?: string
  oe_nasal?: string
  oe_temporal?: string
  visao_cromatica?: string
  visao_estereoscopica?: string
  ofuscamento_tempo?: string
  observacoes?: string
}

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

export default function AcuidadeVisualPage() {
  const { notification } = App.useApp()
  const navigate = useNavigate()
  const { id } = useParams()
  const [form] = Form.useForm<FormValues>()
  const [idExame, setIdExame] = useState<number | null>(null)
  const [status, setStatus] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [activeSection, setActiveSection] = useState<string>('identificacao')
  const isFinalizado = status === 'FINALIZADO'

  useEffect(() => {
    if (!id) return
    setLoading(true)
    buscarProntuarioPorId(Number(id))
      .then((exame: ProntuarioResponse) => {
        setIdExame(exame.id_exame)
        setStatus(exame.ds_status)
        const d = (exame.ds_dados ?? {}) as Record<string, unknown>
        const od = (d.od ?? {}) as Record<string, unknown>
        const oe = (d.oe ?? {}) as Record<string, unknown>
        const campo = (d.campo_visual ?? {}) as Record<string, unknown>
        form.setFieldsValue({
          id_paciente: exame.id_paciente,
          nm_paciente: exame.nm_paciente ?? '',
          dt_nascimento: exame.dt_nascimento_paciente ? dayjs(exame.dt_nascimento_paciente) : null,
          id_atendimento: exame.id_atendimento,
          tipo_exame: d.tipo_exame as string,
          od_sem: od.od_sem as string,
          od_com: od.od_com as string,
          oe_sem: oe.oe_sem as string,
          oe_com: oe.oe_com as string,
          od_nasal: campo.od_nasal as string,
          od_temporal: campo.od_temporal as string,
          oe_nasal: campo.oe_nasal as string,
          oe_temporal: campo.oe_temporal as string,
          visao_cromatica: d.visao_cromatica as string,
          visao_estereoscopica: d.visao_estereoscopica as string,
          ofuscamento_tempo: d.ofuscamento_tempo as string,
          observacoes: (d.observacoes as string) ?? exame.ds_observacoes ?? '',
        })
      })
      .catch(() => notification.error({ message: 'Prontuário não encontrado.' }))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const buildPayload = (v: FormValues) => {
    const dados = {
      tipo_exame: v.tipo_exame ?? '',
      od: { od_sem: v.od_sem ?? '', od_com: v.od_com ?? '' },
      oe: { oe_sem: v.oe_sem ?? '', oe_com: v.oe_com ?? '' },
      campo_visual: {
        od_nasal: v.od_nasal ?? '',
        od_temporal: v.od_temporal ?? '',
        oe_nasal: v.oe_nasal ?? '',
        oe_temporal: v.oe_temporal ?? '',
      },
      visao_cromatica: v.visao_cromatica ?? 'Sem Alteração',
      visao_estereoscopica: v.visao_estereoscopica ?? 'Normal (Identifica 3 pontos)',
      ofuscamento_tempo: v.ofuscamento_tempo ?? '',
      observacoes: v.observacoes ?? '',
    }
    return {
      id_paciente: v.id_paciente,
      nm_paciente: v.nm_paciente,
      dt_nascimento_paciente: v.dt_nascimento ? v.dt_nascimento.format('YYYY-MM-DD') : null,
      id_atendimento: v.id_atendimento ?? null,
      ds_tipo: 'ACUIDADE_VISUAL' as const,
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
      if (!id) navigate(`/acuidade-visual/${exame.id_exame}`, { replace: true })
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
      baixarBlob(blob, `acuidade_visual_${idExame}.pdf`)
      notification.success({ message: 'PDF gerado.' })
    } catch {
      notification.error({ message: 'Erro ao gerar o PDF.' })
    }
  }

  const scrollTo = (key: string) => {
    setActiveSection(key)
    document.getElementById(`secao-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const tocItems = [
    { key: 'identificacao', label: 'Identificação' },
    { key: 'acuidade', label: 'Acuidade Visual' },
    { key: 'campo', label: 'Campo Visual' },
    { key: 'cromatica', label: 'Cromática / Noturna' },
    { key: 'observacoes', label: 'Observações' },
  ]

  const selectOpts = (opts: string[]) => opts.map((v) => ({ value: v, label: v }))

  return (
    <div style={{ paddingBottom: 88 }}>
      {/* Cabeçalho fixo */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          background: 'linear-gradient(135deg, #0a0f1e 0%, #141b33 100%)',
          borderRadius: 10,
          padding: '14px 18px',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
        <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/acuidade-visual')} style={{ color: '#fff' }}>
          Voltar
        </Button>
        <div style={{ flex: 1, minWidth: 200 }}>
          <Title level={4} style={{ margin: 0, color: '#fff' }}>
            <EyeOutlined /> Atestado de Acuidade Visual
          </Title>
          <Text style={{ color: '#7aa2ff', fontSize: 12 }}>
            {idExame ? `Prontuário #${idExame}` : 'Novo atestado'}
          </Text>
        </div>
        {status && (
          <Tag color={isFinalizado ? 'green' : 'orange'} style={{ margin: 0 }}>
            {isFinalizado ? 'Finalizado' : 'Rascunho'}
          </Tag>
        )}
      </div>

      <Row gutter={16}>
        {/* TOC lateral */}
        <Col xs={24} lg={6} xl={5}>
          <Card size="small" style={{ position: 'sticky', top: 90 }} styles={{ body: { padding: 8 } }}>
            <Space direction="vertical" size={2} style={{ width: '100%' }}>
              {tocItems.map((it) => (
                <Button
                  key={it.key}
                  type={activeSection === it.key ? 'primary' : 'text'}
                  size="small"
                  block
                  style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                  onClick={() => scrollTo(it.key)}
                >
                  {it.label}
                </Button>
              ))}
            </Space>
          </Card>
        </Col>

        {/* Formulário */}
        <Col xs={24} lg={18} xl={19}>
          <Form form={form} layout="vertical" disabled={loading || isFinalizado}>
            <Card
              id="secao-identificacao"
              style={{
                marginBottom: 16,
                scrollMarginTop: 90,
                background: 'linear-gradient(135deg, #0a0f1e 0%, #141b33 100%)',
                border: 'none',
              }}
              styles={{ body: { padding: 20 } }}
            >
              <Title level={5} style={{ color: '#fff', marginTop: 0 }}>
                <ProfileOutlined /> Identificação
              </Title>
              <Row gutter={16}>
                <Col xs={24} sm={12} md={6}>
                  <Form.Item name="id_paciente" label={<span style={{ color: '#c7cede' }}>Prontuário do Paciente</span>} rules={[{ required: true }]}>
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={10}>
                  <Form.Item name="nm_paciente" label={<span style={{ color: '#c7cede' }}>Nome do Paciente</span>} rules={[{ required: true }]}>
                    <Input placeholder="Nome completo" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="dt_nascimento" label={<span style={{ color: '#c7cede' }}>Data de Nascimento</span>}>
                    <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="id_atendimento" label={<span style={{ color: '#c7cede' }}>Atendimento</span>}>
                    <InputNumber style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item name="tipo_exame" label={<span style={{ color: '#c7cede' }}>Tipo de Exame</span>}>
                    <Select options={selectOpts(TIPOS_EXAME)} placeholder="Selecione" />
                  </Form.Item>
                </Col>
              </Row>
            </Card>

            <Collapse
              accordion
              items={[
                {
                  key: 'acuidade',
                  label: 'Acuidade Visual',
                  children: (
                    <div id="secao-acuidade" style={{ scrollMarginTop: 90 }}>
                      <Row gutter={16}>
                        <Col xs={24} md={12}>
                          <Title level={5}>Olho Direito (OD)</Title>
                          <Form.Item name="od_sem" label="Sem Correção">
                            <Select allowClear placeholder="—" options={selectOpts(VALORES_ACUIDADE)} />
                          </Form.Item>
                          <Form.Item name="od_com" label="Com Correção">
                            <Select allowClear placeholder="—" options={selectOpts(VALORES_ACUIDADE)} />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                          <Title level={5}>Olho Esquerdo (OE)</Title>
                          <Form.Item name="oe_sem" label="Sem Correção">
                            <Select allowClear placeholder="—" options={selectOpts(VALORES_ACUIDADE)} />
                          </Form.Item>
                          <Form.Item name="oe_com" label="Com Correção">
                            <Select allowClear placeholder="—" options={selectOpts(VALORES_ACUIDADE)} />
                          </Form.Item>
                        </Col>
                      </Row>
                    </div>
                  ),
                },
                {
                  key: 'campo',
                  label: 'Campo Visual',
                  children: (
                    <div id="secao-campo" style={{ scrollMarginTop: 90 }}>
                      <Row gutter={16}>
                        <Col xs={24} md={12}>
                          <Title level={5}>Olho Direito (OD)</Title>
                          <Form.Item name="od_nasal" label="Visão Nasal">
                            <Select allowClear placeholder="—" options={selectOpts(CAMPO_OPCOES)} />
                          </Form.Item>
                          <Form.Item name="od_temporal" label="Visão Temporal">
                            <Select allowClear placeholder="—" options={selectOpts(CAMPO_OPCOES)} />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={12}>
                          <Title level={5}>Olho Esquerdo (OE)</Title>
                          <Form.Item name="oe_nasal" label="Visão Nasal">
                            <Select allowClear placeholder="—" options={selectOpts(CAMPO_OPCOES)} />
                          </Form.Item>
                          <Form.Item name="oe_temporal" label="Visão Temporal">
                            <Select allowClear placeholder="—" options={selectOpts(CAMPO_OPCOES)} />
                          </Form.Item>
                        </Col>
                      </Row>
                    </div>
                  ),
                },
                {
                  key: 'cromatica',
                  label: 'Cromática / Estereoscópica / Noturna',
                  children: (
                    <div id="secao-cromatica" style={{ scrollMarginTop: 90 }}>
                      <Row gutter={16}>
                        <Col xs={24} md={8}>
                          <Form.Item name="visao_cromatica" label="Visão Cromática">
                            <Select options={selectOpts(CROMATICA_OPCOES)} />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={8}>
                          <Form.Item name="visao_estereoscopica" label="Visão Estereoscópica">
                            <Select options={selectOpts(ESTEREOSCOPICA_OPCOES)} />
                          </Form.Item>
                        </Col>
                        <Col xs={24} md={8}>
                          <Form.Item name="ofuscamento_tempo" label="Ofuscação e Visão Noturna (Tempo)">
                            <Select allowClear placeholder="—" options={selectOpts(OFUSCAMENTO_OPCOES)} />
                          </Form.Item>
                        </Col>
                      </Row>
                    </div>
                  ),
                },
                {
                  key: 'observacoes',
                  label: 'Observações',
                  children: (
                    <div id="secao-observacoes" style={{ scrollMarginTop: 90 }}>
                      <Form.Item name="observacoes">
                        <Input.TextArea rows={3} autoSize={{ minRows: 2, maxRows: 6 }} placeholder="Observações do exame" />
                      </Form.Item>
                    </div>
                  ),
                },
              ]}
            />
          </Form>
        </Col>
      </Row>

      {/* Barra de ações fixa */}
      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: 'rgba(255,255,255,0.95)',
          backdropFilter: 'blur(6px)',
          borderTop: '1px solid #e6e9f0',
          padding: '10px 24px',
          zIndex: 20,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        }}
      >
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
        <Text type="secondary" style={{ marginLeft: 'auto', fontSize: 12 }}>
          {isFinalizado ? 'Prontuário finalizado.' : 'Preencha e salve para gerar o PDF.'}
        </Text>
      </div>
    </div>
  )
}