import { useEffect, useState } from 'react'
import { Tabs, Typography, App, Button, Space, Tag, Card, Divider, Avatar, Modal, Form, Input, Select, DatePicker, Row, Col, message, Alert, Spin, Empty } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, CloseOutlined, EyeOutlined, ReloadOutlined, ClockCircleOutlined, FileTextOutlined, UserOutlined, SendOutlined, CalendarOutlined, ExclamationCircleOutlined, CheckOutlined, BookOutlined } from '@ant-design/icons'
import { useParams, useNavigate } from 'react-router-dom'
import {
  buscarPacientePorId,
  buscarTimeline,
  compararItens,
  exportarHistorico,
  listarQueixas,
  criarQueixa,
  atualizarQueixa,
  arquivarQueixa,
  listarRetornos,
  criarRetorno,
  atualizarRetorno,
  arquivarRetorno,
  listarEncaminhamentos,
  criarEncaminhamento,
  atualizarEncaminhamento,
  arquivarEncaminhamento,
  listarPlanos,
  criarPlano,
  atualizarPlano,
  arquivarPlano,
  atualizarPaciente,
  arquivarPaciente,
  type PacienteResponse,
  type TimelineItem,
  type ItemComparacao,
  type QueixaResponse,
  type RetornoResponse,
  type EncaminhamentoResponse,
  type PlanoAcompanhamentoResponse,
  type TipoEventoTimeline,
} from '@/api/pacienteService'
import triagemService from '@/api/triagemService'
import imitanciometriaService from '@/api/imitanciometriaService'
import TriagemList from '@/components/Pacientes/TriagemList'
import ImitanciometriaList from '@/components/Pacientes/ImitanciometriaList'
import DispositivoList from '@/components/Pacientes/DispositivoList'
import posthog, { isPostHogConfigured } from '@/posthog'

const { Title, Text, Paragraph } = Typography

const TIPO_LABELS: Record<TipoEventoTimeline, string> = {
  EXAME: 'Exame',
  LAUDO: 'Laudo',
  QUEIXA: 'Queixa',
  RETORNO: 'Retorno',
  ENCAMINHAMENTO: 'Encaminhamento',
  PLANO: 'Plano',
  TRIAGEM: 'Triagem',
  IMITANCIOMETRIA: 'Imitanciometria',
  DISPOSITIVO: 'Dispositivo',
  ADAPTACAO: 'Adaptação',
  ENTREGA: 'Entrega',
  AJUSTE: 'Ajuste',
  DEVOLUCAO: 'Devolução',
  ACOMPANHAMENTO_SUBJETIVO: 'Acompanhamento Subjetivo',
  QUESTIONARIO: 'Questionário',
  REVISAO: 'Revisão',
}

const TIPO_ICONS: Record<TipoEventoTimeline, React.ReactNode> = {
  EXAME: <ClockCircleOutlined style={{ color: '#1890ff' }} />,
  LAUDO: <FileTextOutlined style={{ color: '#722ed1' }} />,
  QUEIXA: <ExclamationCircleOutlined style={{ color: '#faad14' }} />,
  RETORNO: <UserOutlined style={{ color: '#52c41a' }} />,
  ENCAMINHAMENTO: <SendOutlined style={{ color: '#eb2f96' }} />,
  PLANO: <CalendarOutlined style={{ color: '#13c2c2' }} />,
  TRIAGEM: <CheckOutlined style={{ color: '#52c41a' }} />,
  IMITANCIOMETRIA: <CheckOutlined style={{ color: '#1890ff' }} />,
  DISPOSITIVO: <EyeOutlined style={{ color: '#eb2f96' }} />,
  ADAPTACAO: <UserOutlined style={{ color: '#52c41a' }} />,
  ENTREGA: <SendOutlined style={{ color: '#1890ff' }} />,
  AJUSTE: <EditOutlined style={{ color: '#722ed1' }} />,
  DEVOLUCAO: <CloseOutlined style={{ color: '#f5222d' }} />,
  ACOMPANHAMENTO_SUBJETIVO: <ClockCircleOutlined style={{ color: '#13c2c2' }} />,
  QUESTIONARIO: <FileTextOutlined style={{ color: '#722ed1' }} />,
  REVISAO: <CalendarOutlined style={{ color: '#eb2f96' }} />,
}

const TIPO_TAG_COLORS: Record<TipoEventoTimeline, string> = {
  EXAME: 'blue',
  LAUDO: 'purple',
  QUEIXA: 'gold',
  RETORNO: 'green',
  ENCAMINHAMENTO: 'magenta',
  PLANO: 'cyan',
  TRIAGEM: 'green',
  IMITANCIOMETRIA: 'blue',
  DISPOSITIVO: 'magenta',
  ADAPTACAO: 'green',
  ENTREGA: 'blue',
  AJUSTE: 'purple',
  DEVOLUCAO: 'red',
  ACOMPANHAMENTO_SUBJETIVO: 'cyan',
  QUESTIONARIO: 'purple',
  REVISAO: 'magenta',
}

function formatDateTime(dateStr: string) {
  return new Date(dateStr).toLocaleString('pt-BR')
}

function formatDate(dateStr: string | null) {
  return dateStr ? new Date(dateStr).toLocaleDateString('pt-BR') : '—'
}

export default function ProntuarioPage() {
  const { id_paciente } = useParams<{ id_paciente: string }>()
  const navigate = useNavigate()
  const { notification } = App.useApp()
  const [paciente, setPaciente] = useState<PacienteResponse | null>(null)
  const [timeline, setTimeline] = useState<TimelineItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<string>('timeline')
  const [comparacaoLoading, setComparacaoLoading] = useState(false)
  const [comparacaoItems, setComparacaoItems] = useState<ItemComparacao[]>([])
  const [comparacaoAvisos, setComparacaoAvisos] = useState<string[]>([])
  const [selectedExames, setSelectedExames] = useState<number[]>([])
  const [selectedTriagens, setSelectedTriagens] = useState<number[]>([])
  const [selectedImitanciometrias, setSelectedImitanciometrias] = useState<number[]>([])

  // Modais
  const [queixaModalVisible, setQueixaModalVisible] = useState(false)
  const [editingQueixa, setEditingQueixa] = useState<QueixaResponse | null>(null)
  const [queixaForm] = Form.useForm()

  const [retornoModalVisible, setRetornoModalVisible] = useState(false)
  const [editingRetorno, setEditingRetorno] = useState<RetornoResponse | null>(null)
  const [retornoForm] = Form.useForm()

  const [encaminhamentoModalVisible, setEncaminhamentoModalVisible] = useState(false)
  const [editingEncaminhamento, setEditingEncaminhamento] = useState<EncaminhamentoResponse | null>(null)
  const [encaminhamentoForm] = Form.useForm()

  const [planoModalVisible, setPlanoModalVisible] = useState(false)
  const [editingPlano, setEditingPlano] = useState<PlanoAcompanhamentoResponse | null>(null)
  const [planoForm] = Form.useForm()

  // ── Paciente: editar/deletar ───────────────────────────────────────────────
  const [editarPacienteModalVisible, setEditarPacienteModalVisible] = useState(false)
  const [deletarPacienteModalVisible, setDeletarPacienteModalVisible] = useState(false)
  const [editarPacienteForm] = Form.useForm<{ nm_paciente: string; ds_sexo: string; dt_nascimento: any; ds_documento: string; ds_email: string; ds_telefone: string; ds_endereco: string; ds_observacoes: string }>()

  const handleEditarPaciente = () => {
    if (!paciente) return
    const dtNascimento = paciente.dt_nascimento ? new Date(paciente.dt_nascimento) : undefined
    editarPacienteForm.setFieldsValue({
      nm_paciente: paciente.nm_paciente || '',
      ds_sexo: paciente.ds_sexo || '',
      dt_nascimento: dtNascimento,
      ds_documento: paciente.ds_documento || '',
      ds_email: paciente.ds_email || '',
      ds_telefone: paciente.ds_telefone || '',
      ds_endereco: paciente.ds_endereco || '',
      ds_observacoes: paciente.ds_observacoes || '',
    })
    setEditarPacienteModalVisible(true)
  }

  const handleSalvarPaciente = async (values: any) => {
    try {
      await atualizarPaciente(parseInt(id_paciente!), {
        nm_paciente: values.nm_paciente,
        ds_sexo: values.ds_sexo,
        dt_nascimento: values.dt_nascimento ? values.dt_nascimento.format('YYYY-MM-DD') : undefined,
        ds_documento: values.ds_documento || undefined,
        ds_email: values.ds_email || undefined,
        ds_telefone: values.ds_telefone || undefined,
        ds_endereco: values.ds_endereco || undefined,
        ds_observacoes: values.ds_observacoes || undefined,
      })
      notification.success({ message: 'Paciente atualizado.' })
      setEditarPacienteModalVisible(false)
      loadData()
    } catch {
      notification.error({ message: 'Erro ao atualizar paciente.' })
    }
  }

  const handleDeletarPaciente = async () => {
    try {
      await arquivarPaciente(parseInt(id_paciente!))
      notification.success({ message: 'Paciente desativado (arquivado).' })
      setDeletarPacienteModalVisible(false)
      navigate('/pacientes')
    } catch {
      notification.error({ message: 'Erro ao desativar paciente.' })
    }
  }

  const loadData = async () => {
    if (!id_paciente) return
    setLoading(true)
    try {
      const [pac, tl] = await Promise.all([
        buscarPacientePorId(parseInt(id_paciente)),
        buscarTimeline(parseInt(id_paciente)),
      ])
      setPaciente(pac)
      setTimeline(tl.items)
    } catch {
      notification.error({ message: 'Erro ao carregar prontuário.' })
      navigate('/pacientes')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id_paciente])

  if (!id_paciente) return null

  const handleCompare = async () => {
    const totalSelected =
      selectedExames.length +
      selectedTriagens.length +
      selectedImitanciometrias.length
    if (totalSelected < 2) {
      message.warning('Selecione pelo menos 2 itens para comparar.')
      return
    }
    if (totalSelected > 10) {
      message.warning('Máximo de 10 itens para comparação.')
      return
    }
    setComparacaoLoading(true)
    try {
      const res = await compararItens(parseInt(id_paciente!), {
        id_exames: selectedExames.length > 0 ? selectedExames : undefined,
        id_triagens: selectedTriagens.length > 0 ? selectedTriagens : undefined,
        id_imitanciometrias: selectedImitanciometrias.length > 0 ? selectedImitanciometrias : undefined,
      })
      setComparacaoItems(res.items)
      setComparacaoAvisos(res.avisos)
      setActiveTab('comparacao')
    } catch {
      notification.error({ message: 'Erro ao comparar itens.' })
    } finally {
      setComparacaoLoading(false)
    }
  }

  const handleExportarHistorico = async () => {
    try {
      const historico = await exportarHistorico(parseInt(id_paciente))
      const content = gerarConteudoHistorico(historico)
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `historico_${paciente?.nm_paciente || id_paciente}_${new Date().toISOString().split('T')[0]}.txt`
      a.click()
      URL.revokeObjectURL(url)
      if (isPostHogConfigured) {
        posthog.capture('patient_history_exported', { id_paciente })
      }
    } catch {
      notification.error({ message: 'Erro ao exportar histórico.' })
    }
  }

  const gerarConteudoHistorico = (historico: any): string => {
    let content = `HISTÓRICO DO PACIENTE\n`
    content += `========================================\n\n`
    content += `Nome: ${historico.paciente.nm_paciente}\n`
    content += `Data de nascimento: ${formatDate(historico.paciente.dt_nascimento)}\n`
    content += `Sexo: ${historico.paciente.ds_sexo || '—'}\n`
    content += `Documento: ${historico.paciente.ds_documento || '—'}\n`
    content += `E-mail: ${historico.paciente.ds_email || '—'}\n`
    content += `Telefone: ${historico.paciente.ds_telefone || '—'}\n`
    content += `Endereço: ${historico.paciente.ds_endereco || '—'}\n`
    content += `Observações: ${historico.paciente.ds_observacoes || '—'}\n`
    content += `\n`
    content += `Total de itens: ${historico.total_itens}\n`
    content += `Gerado em: ${formatDateTime(historico.dt_geracao)}\n\n`
    content += `LINHA DO TEMPO\n`
    content += `========================================\n\n`

    historico.items.forEach((item: any, index: number) => {
      content += `${index + 1}. [${item.tipo}] ${formatDateTime(item.dt_evento)} - ${item.nm_usuario || 'Usuário'}\n`
      content += `   ${item.ds_resumo}\n`
      if (item.ds_detalhes) {
        content += `   Detalhes: ${item.ds_detalhes}\n`
      }
      content += `\n`
    })

    return content
  }

  // ── Queixa ────────────────────────────────────────────────────────────────
  const handleQueixaSubmit = async (values: { ds_queixa: string }) => {
    try {
      if (editingQueixa) {
        await atualizarQueixa(editingQueixa.id_queixa, { ds_queixa: values.ds_queixa })
        notification.success({ message: 'Queixa atualizada.' })
      } else {
        await criarQueixa(parseInt(id_paciente!), { ds_queixa: values.ds_queixa })
        notification.success({ message: 'Queixa registrada.' })
      }
      setQueixaModalVisible(false)
      loadData()
    } catch {
      notification.error({ message: 'Erro ao salvar queixa.' })
    }
  }

  const handleNovaQueixa = () => {
    setEditingQueixa(null)
    queixaForm.resetFields()
    setQueixaModalVisible(true)
  }

  const handleEditarQueixa = (idQueixa: number) => {
    // Fetch full queixa data first
    listarQueixas(parseInt(id_paciente!)).then(queixas => {
      const q = queixas.find(x => x.id_queixa === idQueixa)
      if (q) {
        setEditingQueixa(q)
        queixaForm.setFieldsValue({ ds_queixa: q.ds_queixa })
        setQueixaModalVisible(true)
      }
    })
  }

  const handleArquivarQueixa = (idQueixa: number) => {
    Modal.confirm({
      title: 'Arquivar queixa',
      content: 'Esta ação não pode ser desfeita.',
      onOk: async () => {
        try {
          await arquivarQueixa(idQueixa)
          notification.success({ message: 'Queixa arquivada.' })
          loadData()
        } catch {
          notification.error({ message: 'Erro ao arquivar queixa.' })
        }
      },
    })
  }

  // ── Retorno ────────────────────────────────────────────────────────────────
  const handleRetornoSubmit = async (values: { ds_retorno: string; id_exame_origem?: number }) => {
    try {
      if (editingRetorno) {
        await atualizarRetorno(editingRetorno.id_retorno, { ds_retorno: values.ds_retorno })
        notification.success({ message: 'Retorno atualizado.' })
      } else {
        await criarRetorno(parseInt(id_paciente!), values)
        notification.success({ message: 'Retorno registrado.' })
      }
      setRetornoModalVisible(false)
      loadData()
    } catch {
      notification.error({ message: 'Erro ao salvar retorno.' })
    }
  }

  const handleNovoRetorno = () => {
    setEditingRetorno(null)
    retornoForm.resetFields()
    setRetornoModalVisible(true)
  }

  const handleEditarRetorno = (idRetorno: number) => {
    listarRetornos(parseInt(id_paciente!)).then(retornos => {
      const r = retornos.find(x => x.id_retorno === idRetorno)
      if (r) {
        setEditingRetorno(r)
        retornoForm.setFieldsValue({ ds_retorno: r.ds_retorno, id_exame_origem: r.id_exame_origem })
        setRetornoModalVisible(true)
      }
    })
  }

  const handleArquivarRetorno = (idRetorno: number) => {
    Modal.confirm({
      title: 'Arquivar retorno',
      onOk: async () => {
        try {
          await arquivarRetorno(idRetorno)
          notification.success({ message: 'Retorno arquivado.' })
          loadData()
        } catch {
          notification.error({ message: 'Erro ao arquivar retorno.' })
        }
      },
    })
  }

  // ── Encaminhamento ─────────────────────────────────────────────────────────
  const handleEncaminhamentoSubmit = async (values: { ds_destino: string; ds_motivo?: string; ds_status?: 'PENDENTE' | 'REALIZADO' | 'CANCELADO' }) => {
    try {
      if (editingEncaminhamento) {
        await atualizarEncaminhamento(editingEncaminhamento.id_encaminhamento, values)
        notification.success({ message: 'Encaminhamento atualizado.' })
      } else {
        await criarEncaminhamento(parseInt(id_paciente!), { ds_destino: values.ds_destino, ds_motivo: values.ds_motivo })
        notification.success({ message: 'Encaminhamento registrado.' })
      }
      setEncaminhamentoModalVisible(false)
      loadData()
    } catch {
      notification.error({ message: 'Erro ao salvar encaminhamento.' })
    }
  }

  const handleNovoEncaminhamento = () => {
    setEditingEncaminhamento(null)
    encaminhamentoForm.resetFields()
    setEncaminhamentoModalVisible(true)
  }

  const handleEditarEncaminhamento = (idEncaminhamento: number) => {
    listarEncaminhamentos(parseInt(id_paciente!)).then(encaminhamentos => {
      const e = encaminhamentos.find(x => x.id_encaminhamento === idEncaminhamento)
      if (e) {
        setEditingEncaminhamento(e)
        encaminhamentoForm.setFieldsValue({ ds_destino: e.ds_destino, ds_motivo: e.ds_motivo, ds_status: e.ds_status as 'PENDENTE' | 'REALIZADO' | 'CANCELADO' })
        setEncaminhamentoModalVisible(true)
      }
    })
  }

  const handleArquivarEncaminhamento = (idEncaminhamento: number) => {
    Modal.confirm({
      title: 'Arquivar encaminhamento',
      onOk: async () => {
        try {
          await arquivarEncaminhamento(idEncaminhamento)
          notification.success({ message: 'Encaminhamento arquivado.' })
          loadData()
        } catch {
          notification.error({ message: 'Erro ao arquivar encaminhamento.' })
        }
      },
    })
  }

  // ── Plano ──────────────────────────────────────────────────────────────────
  const handlePlanoSubmit = async (values: { ds_plano: string; ds_status?: 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO'; dt_proximo_retorno?: any }) => {
    try {
      const payload = {
        ds_plano: values.ds_plano,
        ds_status: values.ds_status,
        dt_proximo_retorno: values.dt_proximo_retorno ? values.dt_proximo_retorno.format('YYYY-MM-DD') : undefined,
      }
      if (editingPlano) {
        await atualizarPlano(editingPlano.id_plano, payload)
        notification.success({ message: 'Plano atualizado.' })
      } else {
        await criarPlano(parseInt(id_paciente!), payload)
        notification.success({ message: 'Plano de acompanhamento criado.' })
      }
      setPlanoModalVisible(false)
      loadData()
    } catch {
      notification.error({ message: 'Erro ao salvar plano.' })
    }
  }

  const handleNovoPlano = () => {
    setEditingPlano(null)
    planoForm.resetFields()
    setPlanoModalVisible(true)
  }

  const handleEditarPlano = (idPlano: number) => {
    listarPlanos(parseInt(id_paciente!)).then(planos => {
      const p = planos.find(x => x.id_plano === idPlano)
      if (p) {
        setEditingPlano(p)
        planoForm.setFieldsValue({
          ds_plano: p.ds_plano,
          ds_status: p.ds_status as 'EM_ANDAMENTO' | 'CONCLUIDO' | 'CANCELADO',
          dt_proximo_retorno: p.dt_proximo_retorno ? new Date(p.dt_proximo_retorno) : null,
        })
        setPlanoModalVisible(true)
      }
    })
  }

  const handleArquivarPlano = (idPlano: number) => {
    Modal.confirm({
      title: 'Arquivar plano',
      onOk: async () => {
        try {
          await arquivarPlano(idPlano)
          notification.success({ message: 'Plano arquivado.' })
          loadData()
        } catch {
          notification.error({ message: 'Erro ao arquivar plano.' })
        }
      },
    })
  }

  if (loading && !paciente) {
    return <Spin size="large" tip="Carregando prontuário..." />
  }

  if (!paciente) {
    return <Empty description="Paciente não encontrado" />
  }

  // ── Tab Renderers (inner functions to access state) ────────────────────────

  const renderTimelineTab = () => (
    <div style={{ marginTop: 16 }}>
      {timeline.length === 0 ? (
        <Empty description="Nenhum evento na linha do tempo" />
      ) : (
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          {timeline.map((item, idx) => (
            <Card key={`${item.tipo}-${item.id_referencia}-${idx}`} style={{ width: '100%' }}>
              <Space style={{ width: '100%', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Space align="start" size={12}>
                  {TIPO_ICONS[item.tipo]}
                  <div>
                    <Space wrap align="center" size={8}>
                      <Title level={5} style={{ margin: 0 }}>
                        {TIPO_LABELS[item.tipo]}
                      </Title>
                      <Tag color={TIPO_TAG_COLORS[item.tipo]}>{formatDateTime(item.dt_evento)}</Tag>
                    </Space>
                    <Text type="secondary" style={{ marginTop: 4, display: 'block' }}>
                      {item.ds_resumo}
                    </Text>
                    {item.ds_detalhes && (
                      <Paragraph type="secondary" style={{ marginTop: 8 }}>
                        {item.ds_detalhes}
                      </Paragraph>
                    )}
                    <Text type="secondary" style={{ fontSize: 12, marginTop: 4, display: 'block' }}>
                      Usuário: {item.id_usuario}
                    </Text>
                  </div>
                </Space>
              </Space>
            </Card>
          ))}
        </Space>
      )}
    </div>
  )

  const renderComparacaoTab = () => {
    const examesDoPaciente = timeline
      .filter((t) => t.tipo === 'EXAME')
      .map((t) => ({ id: t.id_referencia, label: t.ds_resumo || `Exame ${t.id_referencia}`, dt: t.dt_evento }))
    const triagensDoPaciente = timeline
      .filter((t) => t.tipo === 'TRIAGEM')
      .map((t) => ({ id: t.id_referencia, label: t.ds_resumo || `Triagem ${t.id_referencia}`, dt: t.dt_evento }))
    const imitanciometriasDoPaciente = timeline
      .filter((t) => t.tipo === 'IMITANCIOMETRIA')
      .map((t) => ({ id: t.id_referencia, label: t.ds_resumo || `Imitanciometria ${t.id_referencia}`, dt: t.dt_evento }))

    const totalSelected = selectedExames.length + selectedTriagens.length + selectedImitanciometrias.length

    return (
      <div style={{ marginTop: 16 }}>
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap' }}>
          <Title level={4} style={{ margin: 0 }}>Selecionar itens para comparar</Title>
          <Button
            type="primary"
            icon={<EyeOutlined />}
            onClick={handleCompare}
            loading={comparacaoLoading}
            disabled={totalSelected < 2 || totalSelected > 10}
          >
            Comparar ({totalSelected}/10)
          </Button>
        </Space>

        {comparacaoAvisos.length > 0 && (
          <Alert style={{ marginBottom: 16 }} message="Avisos" type="warning" showIcon
            description={
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {comparacaoAvisos.map((aviso, i) => (
                  <li key={i}>{aviso}</li>
                ))}
              </ul>
            }
          />
        )}

        <div style={{ marginBottom: 24 }}>
          <p style={{ marginBottom: 8, fontWeight: 500 }}>Exames disponíveis:</p>
          <Space wrap size={8}>
            {examesDoPaciente.map((ex) => (
              <Tag
                key={ex.id}
                color="blue"
                style={{ cursor: 'pointer', border: selectedExames.includes(ex.id) ? '2px solid #1890ff' : undefined }}
                onClick={() =>
                  setSelectedExames(checked => checked.includes(ex.id) ? checked.filter(id => id !== ex.id) : [...checked, ex.id])
                }
              >
                <Space>
                  {ex.label} ({formatDateTime(ex.dt)})
                  {selectedExames.includes(ex.id) && <CheckOutlined style={{ color: '#1890ff' }} />}
                </Space>
              </Tag>
            ))}
            {examesDoPaciente.length === 0 && <Text type="secondary">Nenhum exame encontrado para este paciente.</Text>}
          </Space>
        </div>

        {triagensDoPaciente.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <p style={{ marginBottom: 8, fontWeight: 500 }}>Triagens auditivas disponíveis:</p>
            <Space wrap size={8}>
              {triagensDoPaciente.map((tr) => (
                <Tag
                  key={tr.id}
                  color="green"
                  style={{ cursor: 'pointer', border: selectedTriagens.includes(tr.id) ? '2px solid #52c41a' : undefined }}
                  onClick={() =>
                    setSelectedTriagens(checked => checked.includes(tr.id) ? checked.filter(id => id !== tr.id) : [...checked, tr.id])
                  }
                >
                  <Space>
                    {tr.label} ({formatDateTime(tr.dt)})
                    {selectedTriagens.includes(tr.id) && <CheckOutlined style={{ color: '#52c41a' }} />}
                  </Space>
                </Tag>
              ))}
            </Space>
          </div>
        )}

        {imitanciometriasDoPaciente.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <p style={{ marginBottom: 8, fontWeight: 500 }}>Imitanciometrias disponíveis:</p>
            <Space wrap size={8}>
              {imitanciometriasDoPaciente.map((im) => (
                <Tag
                  key={im.id}
                  color="cyan"
                  style={{ cursor: 'pointer', border: selectedImitanciometrias.includes(im.id) ? '2px solid #13c2c2' : undefined }}
                  onClick={() =>
                    setSelectedImitanciometrias(checked => checked.includes(im.id) ? checked.filter(id => id !== im.id) : [...checked, im.id])
                  }
                >
                  <Space>
                    {im.label} ({formatDateTime(im.dt)})
                    {selectedImitanciometrias.includes(im.id) && <CheckOutlined style={{ color: '#13c2c2' }} />}
                  </Space>
                </Tag>
              ))}
            </Space>
          </div>
        )}

        {comparacaoItems.length > 0 && (
          <Divider style={{ marginBottom: 16 }} orientation="left">Resultado da Comparação</Divider>
        )}

        {comparacaoItems.map((item) => (
          <Card key={`${item.tipo}-${item.id_referencia}`} style={{ marginBottom: 16 }}>
            <Title level={5} style={{ marginBottom: 12 }}>
              {item.ds_tipo} - {formatDateTime(item.dt_evento)}
            </Title>
            {item.tipo === 'EXAME' && item.resultado_audio ? (
              <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, fontFamily: 'monospace', fontSize: 12 }}>
                <pre>{JSON.stringify(item.resultado_audio, null, 2)}</pre>
              </div>
            ) : item.tipo === 'TRIAGEM' && item.resultado_json ? (
              <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, fontFamily: 'monospace', fontSize: 12 }}>
                <pre>{JSON.stringify(item.resultado_json, null, 2)}</pre>
              </div>
            ) : item.tipo === 'IMITANCIOMETRIA' && item.resultado_json ? (
              <div style={{ background: '#f5f5f5', padding: 16, borderRadius: 8, fontFamily: 'monospace', fontSize: 12 }}>
                <pre>{JSON.stringify(item.resultado_json, null, 2)}</pre>
              </div>
            ) : (
              <Text type="secondary">Sem resultado detalhado disponível.</Text>
            )}
          </Card>
        ))}

        {comparacaoItems.length === 0 && selectedExames.length === 0 && selectedTriagens.length === 0 && selectedImitanciometrias.length === 0 && (
          <Empty description="Selecione itens acima e clique em Comparar" />
        )}
      </div>
    )
  }

  const renderQueixasTab = () => {
    const queixas = timeline.filter((t) => t.tipo === 'QUEIXA')

    return (
      <div style={{ marginTop: 16 }}>
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
          <Title level={4} style={{ margin: 0 }}>Queixas Registradas</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleNovaQueixa}>
            Nova Queixa
          </Button>
        </Space>
        {queixas.length === 0 ? (
          <Empty description="Nenhuma queixa registrada" />
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            {queixas.map((q) => (
              <Card key={q.id_referencia} style={{ width: '100%' }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <Space wrap align="center" size={8}>
                      <Title level={5} style={{ margin: 0 }}>{q.ds_resumo}</Title>
                      <Tag color="gold">{formatDateTime(q.dt_evento)}</Tag>
                    </Space>
                    {q.ds_detalhes && <Paragraph type="secondary" style={{ marginTop: 8 }}>{q.ds_detalhes}</Paragraph>}
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                      Usuário: {q.id_usuario}
                    </Text>
                  </div>
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => handleEditarQueixa(q.id_referencia)}>
                      Editar
                    </Button>
                    <Button size="small" danger icon={<CloseOutlined />} onClick={() => handleArquivarQueixa(q.id_referencia)}>
                      Arquivar
                    </Button>
                  </Space>
                </Space>
              </Card>
            ))}
          </Space>
        )}
      </div>
    )
  }

  const renderRetornosTab = () => {
    const retornos = timeline.filter((t) => t.tipo === 'RETORNO')

    return (
      <div style={{ marginTop: 16 }}>
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
          <Title level={4} style={{ margin: 0 }}>Retornos</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleNovoRetorno}>
            Novo Retorno
          </Button>
        </Space>
        {retornos.length === 0 ? (
          <Empty description="Nenhum retorno registrado" />
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            {retornos.map((r) => (
              <Card key={r.id_referencia} style={{ width: '100%' }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <Space wrap align="center" size={8}>
                      <Title level={5} style={{ margin: 0 }}>{r.ds_resumo}</Title>
                      <Tag color="green">{formatDateTime(r.dt_evento)}</Tag>
                    </Space>
                    {r.ds_detalhes && <Paragraph type="secondary" style={{ marginTop: 8 }}>{r.ds_detalhes}</Paragraph>}
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                      Usuário: {r.id_usuario}
                    </Text>
                  </div>
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => handleEditarRetorno(r.id_referencia)}>
                      Editar
                    </Button>
                    <Button size="small" danger icon={<CloseOutlined />} onClick={() => handleArquivarRetorno(r.id_referencia)}>
                      Arquivar
                    </Button>
                  </Space>
                </Space>
              </Card>
            ))}
          </Space>
        )}
      </div>
    )
  }

  const renderEncaminhamentosTab = () => {
    const encaminhamentos = timeline.filter((t) => t.tipo === 'ENCAMINHAMENTO')

    return (
      <div style={{ marginTop: 16 }}>
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
          <Title level={4} style={{ margin: 0 }}>Encaminhamentos</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleNovoEncaminhamento}>
            Novo Encaminhamento
          </Button>
        </Space>
        {encaminhamentos.length === 0 ? (
          <Empty description="Nenhum encaminhamento registrado" />
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            {encaminhamentos.map((e) => (
              <Card key={e.id_referencia} style={{ width: '100%' }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <Space wrap align="center" size={8}>
                      <Title level={5} style={{ margin: 0 }}>{e.ds_resumo}</Title>
                      <Tag color="magenta">{formatDateTime(e.dt_evento)}</Tag>
                    </Space>
                    {e.ds_detalhes && <Paragraph type="secondary" style={{ marginTop: 8 }}>{e.ds_detalhes}</Paragraph>}
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                      Usuário: {e.id_usuario}
                    </Text>
                  </div>
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => handleEditarEncaminhamento(e.id_referencia)}>
                      Editar
                    </Button>
                    <Button size="small" danger icon={<CloseOutlined />} onClick={() => handleArquivarEncaminhamento(e.id_referencia)}>
                      Arquivar
                    </Button>
                  </Space>
                </Space>
              </Card>
            ))}
          </Space>
        )}
      </div>
    )
  }

  const renderPlanosTab = () => {
    const planos = timeline.filter((t) => t.tipo === 'PLANO')

    return (
      <div style={{ marginTop: 16 }}>
        <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 16 }}>
          <Title level={4} style={{ margin: 0 }}>Planos de Acompanhamento</Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleNovoPlano}>
            Novo Plano
          </Button>
        </Space>
        {planos.length === 0 ? (
          <Empty description="Nenhum plano de acompanhamento" />
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size={12}>
            {planos.map((p) => (
              <Card key={p.id_referencia} style={{ width: '100%' }}>
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <div style={{ flex: 1 }}>
                    <Space wrap align="center" size={8}>
                      <Title level={5} style={{ margin: 0 }}>{p.ds_resumo}</Title>
                      <Tag color="cyan">{formatDateTime(p.dt_evento)}</Tag>
                    </Space>
                    {p.ds_detalhes && <Paragraph type="secondary" style={{ marginTop: 8 }}>{p.ds_detalhes}</Paragraph>}
                    <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 4 }}>
                      Usuário: {p.id_usuario}
                    </Text>
                  </div>
                  <Space>
                    <Button size="small" icon={<EditOutlined />} onClick={() => handleEditarPlano(p.id_referencia)}>
                      Editar
                    </Button>
                    <Button size="small" danger icon={<CloseOutlined />} onClick={() => handleArquivarPlano(p.id_referencia)}>
                      Arquivar
                    </Button>
                  </Space>
                </Space>
              </Card>
            ))}
          </Space>
        )}
      </div>
    )
  }

  const renderModals = () => (
    <>
      {/* Queixa Modal */}
      <Modal
        title={editingQueixa ? 'Editar Queixa' : 'Nova Queixa'}
        open={queixaModalVisible}
        onCancel={() => { setQueixaModalVisible(false); setEditingQueixa(null); queixaForm.resetFields(); }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form form={queixaForm} layout="vertical" onFinish={handleQueixaSubmit} initialValues={{ ds_queixa: '' }}>
          <Form.Item name="ds_queixa" label="Queixa" rules={[{ required: true, message: 'Informe a queixa' }]}>
            <Input.TextArea rows={4} placeholder="Descreva a queixa do paciente" />
          </Form.Item>
          <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => { setQueixaModalVisible(false); setEditingQueixa(null); queixaForm.resetFields(); }}>Cancelar</Button>
            <Button type="primary" htmlType="submit">{editingQueixa ? 'Salvar alterações' : 'Registrar queixa'}</Button>
          </Space>
        </Form>
      </Modal>

      {/* Retorno Modal */}
      <Modal
        title={editingRetorno ? 'Editar Retorno' : 'Novo Retorno'}
        open={retornoModalVisible}
        onCancel={() => { setRetornoModalVisible(false); setEditingRetorno(null); retornoForm.resetFields(); }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form form={retornoForm} layout="vertical" onFinish={handleRetornoSubmit} initialValues={{ ds_retorno: '' }}>
          <Form.Item name="ds_retorno" label="Retorno" rules={[{ required: true, message: 'Informe o retorno' }]}>
            <Input.TextArea rows={4} placeholder="Descreva o retorno do paciente" />
          </Form.Item>
          <Form.Item name="id_exame_origem" label="Exame de origem (opcional)">
            <Input placeholder="ID do exame que originou o retorno" type="number" />
          </Form.Item>
          <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => { setRetornoModalVisible(false); setEditingRetorno(null); retornoForm.resetFields(); }}>Cancelar</Button>
            <Button type="primary" htmlType="submit">{editingRetorno ? 'Salvar alterações' : 'Registrar retorno'}</Button>
          </Space>
        </Form>
      </Modal>

      {/* Encaminhamento Modal */}
      <Modal
        title={editingEncaminhamento ? 'Editar Encaminhamento' : 'Novo Encaminhamento'}
        open={encaminhamentoModalVisible}
        onCancel={() => { setEncaminhamentoModalVisible(false); setEditingEncaminhamento(null); encaminhamentoForm.resetFields(); }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form form={encaminhamentoForm} layout="vertical" onFinish={handleEncaminhamentoSubmit} initialValues={{ ds_destino: '', ds_motivo: '', ds_status: 'PENDENTE' }}>
          <Form.Item name="ds_destino" label="Destino" rules={[{ required: true, message: 'Informe o destino' }]}>
            <Input placeholder="Para onde/para quem (ex: Otorrinolaringologista, Neurologista, etc.)" />
          </Form.Item>
          <Form.Item name="ds_motivo" label="Motivo">
            <Input.TextArea rows={3} placeholder="Motivo do encaminhamento" />
          </Form.Item>
          {editingEncaminhamento && (
            <Form.Item name="ds_status" label="Status">
              <Select placeholder="Selecione o status" options={[
                { value: 'PENDENTE', label: 'Pendente' },
                { value: 'REALIZADO', label: 'Realizado' },
                { value: 'CANCELADO', label: 'Cancelado' },
              ]} />
            </Form.Item>
          )}
          <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => { setEncaminhamentoModalVisible(false); setEditingEncaminhamento(null); encaminhamentoForm.resetFields(); }}>Cancelar</Button>
            <Button type="primary" htmlType="submit">{editingEncaminhamento ? 'Salvar alterações' : 'Registrar encaminhamento'}</Button>
          </Space>
        </Form>
      </Modal>

      {/* Plano Modal */}
      <Modal
        title={editingPlano ? 'Editar Plano de Acompanhamento' : 'Novo Plano de Acompanhamento'}
        open={planoModalVisible}
        onCancel={() => { setPlanoModalVisible(false); setEditingPlano(null); planoForm.resetFields(); }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form form={planoForm} layout="vertical" onFinish={handlePlanoSubmit} initialValues={{ ds_plano: '', ds_status: 'EM_ANDAMENTO' }}>
          <Form.Item name="ds_plano" label="Plano" rules={[{ required: true, message: 'Informe o plano de acompanhamento' }]}>
            <Input.TextArea rows={4} placeholder="Descreva o plano de acompanhamento do paciente" />
          </Form.Item>
          <Form.Item name="ds_status" label="Status">
            <Select placeholder="Selecione o status" options={[
              { value: 'EM_ANDAMENTO', label: 'Em andamento' },
              { value: 'CONCLUIDO', label: 'Concluído' },
              { value: 'CANCELADO', label: 'Cancelado' },
            ]} />
          </Form.Item>
          <Form.Item name="dt_proximo_retorno" label="Próximo retorno (opcional)">
            <DatePicker picker="date" format="DD/MM/YYYY" placeholder="Selecione a data" />
          </Form.Item>
          <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => { setPlanoModalVisible(false); setEditingPlano(null); planoForm.resetFields(); }}>Cancelar</Button>
            <Button type="primary" htmlType="submit">{editingPlano ? 'Salvar alterações' : 'Criar plano'}</Button>
          </Space>
        </Form>
      </Modal>

      {/* Editar Paciente Modal */}
      <Modal
        title="Editar Paciente"
        open={editarPacienteModalVisible}
        onCancel={() => { setEditarPacienteModalVisible(false); editarPacienteForm.resetFields(); }}
        footer={null}
        width={600}
        destroyOnClose
      >
        <Form
          form={editarPacienteForm}
          layout="vertical"
          onFinish={handleSalvarPaciente}
          initialValues={{
            nm_paciente: '',
            ds_sexo: '',
            dt_nascimento: undefined,
            ds_documento: '',
            ds_email: '',
            ds_telefone: '',
            ds_endereco: '',
            ds_observacoes: '',
          }}
        >
          <Form.Item name="nm_paciente" label="Nome do Paciente *" rules={[{ required: true, message: 'Informe o nome' }]}>
            <Input placeholder="Nome completo" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="ds_sexo" label="Sexo">
                <Select options={[
                  { value: 'M', label: 'Masculino' },
                  { value: 'F', label: 'Feminino' },
                  { value: 'O', label: 'Outro' },
                ]} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="dt_nascimento" label="Data de Nascimento">
                <DatePicker picker="date" format="DD/MM/YYYY" placeholder="Selecione a data" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="ds_documento" label="Documento (CPF/CNS)">
            <Input placeholder="Documento do paciente" />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="ds_email" label="E-mail">
                <Input placeholder="E-mail" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="ds_telefone" label="Telefone">
                <Input placeholder="Telefone" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="ds_endereco" label="Endereço">
            <Input placeholder="Endereço" />
          </Form.Item>
          <Form.Item name="ds_observacoes" label="Observações">
            <Input.TextArea rows={3} placeholder="Observações" />
          </Form.Item>
          <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
            <Button onClick={() => { setEditarPacienteModalVisible(false); editarPacienteForm.resetFields(); }}>Cancelar</Button>
            <Button type="primary" htmlType="submit">Salvar Alterações</Button>
          </Space>
        </Form>
      </Modal>

      {/* Deletar/Desativar Paciente Modal */}
      <Modal
        title="Desativar Paciente"
        open={deletarPacienteModalVisible}
        onCancel={() => setDeletarPacienteModalVisible(false)}
        footer={null}
        width={500}
        destroyOnClose
      >
        <div style={{ padding: 24 }}>
          <Typography.Text type="warning">Tem certeza que deseja desativar este paciente?</Typography.Text>
          <Typography.Text style={{ marginTop: 8 }}>O paciente será marcado como inativo e não aparecerá nas listas ativas.</Typography.Text>
        </div>
        <Space style={{ marginTop: 24, width: '100%', justifyContent: 'flex-end' }}>
          <Button onClick={() => setDeletarPacienteModalVisible(false)}>Cancelar</Button>
          <Button type="primary" danger icon={<DeleteOutlined />} onClick={handleDeletarPaciente}>Desativar Paciente</Button>
        </Space>
      </Modal>
    </>
  )

  return (
    <div style={{ padding: 24 }}>
      {/* Header */}
      <Space style={{ width: '100%', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap' }}>
        <div>
          <Space align="center">
            <Avatar size={64} icon={<UserOutlined />} style={{ background: '#e6f7ff', marginRight: 16 }} />
            <div>
              <Title level={3} style={{ margin: 0 }}>
                {paciente.nm_paciente}
              </Title>
              <Space wrap style={{ marginTop: 4 }}>
                <Tag>Nasc: {formatDate(paciente.dt_nascimento)}</Tag>
                <Tag>{paciente.ds_sexo || 'Sexo não informado'}</Tag>
                {paciente.ds_documento && <Tag>Doc: {paciente.ds_documento}</Tag>}
                <Tag color={paciente.fl_ativo ? 'green' : 'red'}>{paciente.fl_ativo ? 'Ativo' : 'Arquivado'}</Tag>
              </Space>
            </div>
          </Space>
          <Text type="secondary" style={{ marginTop: 8, display: 'block' }}>
            {paciente.ds_email && `E-mail: ${paciente.ds_email}  `}
            {paciente.ds_telefone && `Telefone: ${paciente.ds_telefone}  `}
            {paciente.ds_endereco && `Endereço: ${paciente.ds_endereco}`}
          </Text>
        </div>
        <Space wrap>
          <Button icon={<ReloadOutlined />} onClick={loadData}>Atualizar</Button>
          <Button icon={<EditOutlined />} onClick={handleEditarPaciente}>Editar Paciente</Button>
          <Button icon={<BookOutlined />} onClick={() => setDeletarPacienteModalVisible(true)}>Desativar</Button>
          <Button icon={<EyeOutlined />} type="primary" onClick={handleExportarHistorico}>Exportar Histórico</Button>
        </Space>
      </Space>

      {/* Tabs */}
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        <Tabs.TabPane tab="Linha do Tempo" key="timeline">
          {renderTimelineTab()}
        </Tabs.TabPane>
        <Tabs.TabPane tab="Comparação de Exames" key="comparacao">
          {renderComparacaoTab()}
        </Tabs.TabPane>
        <Tabs.TabPane tab="Triagem Auditiva" key="triagem">
          <TriagemList idPaciente={parseInt(id_paciente!)} onRefresh={loadData} triagemService={triagemService} />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Imitanciometria" key="imitanciometria">
          <ImitanciometriaList idPaciente={parseInt(id_paciente!)} onRefresh={loadData} imitanciometriaService={imitanciometriaService} />
        </Tabs.TabPane>
        <Tabs.TabPane tab="Queixas" key="queixas">
          {renderQueixasTab()}
        </Tabs.TabPane>
        <Tabs.TabPane tab="Retornos" key="retornos">
          {renderRetornosTab()}
        </Tabs.TabPane>
        <Tabs.TabPane tab="Encaminhamentos" key="encaminhamentos">
          {renderEncaminhamentosTab()}
        </Tabs.TabPane>
        <Tabs.TabPane tab="Planos de Acompanhamento" key="planos">
          {renderPlanosTab()}
        </Tabs.TabPane>
        <Tabs.TabPane tab="Aparelhos Auditivos" key="dispositivos">
          <DispositivoList idPaciente={parseInt(id_paciente!)} onRefresh={loadData} />
        </Tabs.TabPane>
      </Tabs>

      {renderModals()}
    </div>
  )
}