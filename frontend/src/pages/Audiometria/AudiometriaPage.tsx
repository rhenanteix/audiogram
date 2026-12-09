import { useState, useEffect } from 'react'
import {
  Card, Col, Row, Typography, Input, Divider, Tag, Select,
  Button, Space, Alert, Spin, App, InputNumber, DatePicker,
} from 'antd'
import {
  SaveOutlined, FilePdfOutlined, CheckCircleOutlined, LoadingOutlined, EditOutlined, CloseOutlined,
} from '@ant-design/icons'
import { useSearchParams } from 'react-router-dom'
import dayjs from 'dayjs'
import AudiogramChart from './AudiogramChart'
import ThresholdInput from './ThresholdInput'
import SpeechAudiometryInput from './SpeechAudiometryInput'
import type { AudiometryData, HearingLossType, HearingLossGrade } from '@/types'
import { calculatePTA, classifyHearingLoss } from '@/types'
import {
  buscarPacientePorId,
  buscarPacientes,
} from '@/api/pacienteService'
import {
  buscarExamePorAtendimento,
  buscarExamePorId,
  criarExameAudiometria,
  atualizarExameAudiometria,
  alterarExameFinalizadoAudiometria,
  finalizarExame,
  gerarLaudoPdf,
  type ResultadoAudioResponse,
  type ExameAudiometriaCreate,
} from '@/api/exameService'
import posthog, { isPostHogConfigured } from '@/posthog'

const { Title, Text } = Typography
const { TextArea } = Input

// ── Helpers de conversão ──────────────────────────────────────────────────────

const emptyThresholds = () => ({ airConduction: {}, boneConduction: {}, airNR: {}, boneNR: {} })
const emptySpeech = () => ({
  srt: null, sdt: null,
  irf: null, irfIntensity: null,
  irfDis: null, irfDisDb: null,
  irfTri: null, irfTriDb: null,
})
const emptyMasking = () => ({ va: null, vo: null, lrf: null, iprf: null })
const emptyData = (): AudiometryData => ({
  rightEar: emptyThresholds(),
  leftEar: emptyThresholds(),
  speechRight: emptySpeech(),
  speechLeft: emptySpeech(),
  maskingRight: emptyMasking(),
  maskingLeft: emptyMasking(),
  hearingLossType: null,
  hearingLossGrade: null,
  conclusion: '',
  observations: '',
  chiefComplaint: '',
})

function resultadoToData(r: ResultadoAudioResponse): AudiometryData {
  return {
    rightEar: {
      airConduction: {
        250: r.od_va_250 ?? undefined, 500: r.od_va_500 ?? undefined,
        750: r.od_va_750 ?? undefined, 1000: r.od_va_1000 ?? undefined,
        1500: r.od_va_1500 ?? undefined, 2000: r.od_va_2000 ?? undefined,
        3000: r.od_va_3000 ?? undefined, 4000: r.od_va_4000 ?? undefined,
        6000: r.od_va_6000 ?? undefined, 8000: r.od_va_8000 ?? undefined,
      },
      boneConduction: {
        500: r.od_vo_500 ?? undefined, 1000: r.od_vo_1000 ?? undefined,
        2000: r.od_vo_2000 ?? undefined, 3000: r.od_vo_3000 ?? undefined, 4000: r.od_vo_4000 ?? undefined,
      },
      airNR: {
        250: !!(r.od_va_250_nr), 500: !!(r.od_va_500_nr),
        750: !!(r.od_va_750_nr), 1000: !!(r.od_va_1000_nr),
        1500: !!(r.od_va_1500_nr), 2000: !!(r.od_va_2000_nr),
        3000: !!(r.od_va_3000_nr), 4000: !!(r.od_va_4000_nr),
        6000: !!(r.od_va_6000_nr), 8000: !!(r.od_va_8000_nr),
      },
      boneNR: {
        500: !!(r.od_vo_500_nr), 1000: !!(r.od_vo_1000_nr),
        2000: !!(r.od_vo_2000_nr), 3000: !!(r.od_vo_3000_nr), 4000: !!(r.od_vo_4000_nr),
      },
    },
    leftEar: {
      airConduction: {
        250: r.oe_va_250 ?? undefined, 500: r.oe_va_500 ?? undefined,
        750: r.oe_va_750 ?? undefined, 1000: r.oe_va_1000 ?? undefined,
        1500: r.oe_va_1500 ?? undefined, 2000: r.oe_va_2000 ?? undefined,
        3000: r.oe_va_3000 ?? undefined, 4000: r.oe_va_4000 ?? undefined,
        6000: r.oe_va_6000 ?? undefined, 8000: r.oe_va_8000 ?? undefined,
      },
      boneConduction: {
        500: r.oe_vo_500 ?? undefined, 1000: r.oe_vo_1000 ?? undefined,
        2000: r.oe_vo_2000 ?? undefined, 3000: r.oe_vo_3000 ?? undefined, 4000: r.oe_vo_4000 ?? undefined,
      },
      airNR: {
        250: !!(r.oe_va_250_nr), 500: !!(r.oe_va_500_nr),
        750: !!(r.oe_va_750_nr), 1000: !!(r.oe_va_1000_nr),
        1500: !!(r.oe_va_1500_nr), 2000: !!(r.oe_va_2000_nr),
        3000: !!(r.oe_va_3000_nr), 4000: !!(r.oe_va_4000_nr),
        6000: !!(r.oe_va_6000_nr), 8000: !!(r.oe_va_8000_nr),
      },
      boneNR: {
        500: !!(r.oe_vo_500_nr), 1000: !!(r.oe_vo_1000_nr),
        2000: !!(r.oe_vo_2000_nr), 3000: !!(r.oe_vo_3000_nr), 4000: !!(r.oe_vo_4000_nr),
      },
    },
    speechRight: {
      srt: r.od_lrf ?? null,
      sdt: r.od_sdt ?? null,
      irf: r.od_iprf_mon ?? null,
      irfIntensity: r.od_iprf_int ?? null,
      irfDis: r.od_iprf_dis ?? null,
      irfDisDb: r.od_iprf_dis_db ?? null,
      irfTri: r.od_iprf_tri ?? null,
      irfTriDb: r.od_iprf_tri_db ?? null,
    },
    speechLeft: {
      srt: r.oe_lrf ?? null,
      sdt: r.oe_sdt ?? null,
      irf: r.oe_iprf_mon ?? null,
      irfIntensity: r.oe_iprf_int ?? null,
      irfDis: r.oe_iprf_dis ?? null,
      irfDisDb: r.oe_iprf_dis_db ?? null,
      irfTri: r.oe_iprf_tri ?? null,
      irfTriDb: r.oe_iprf_tri_db ?? null,
    },
    maskingRight: {
      va: r.od_mask_va ?? null, vo: r.od_mask_vo ?? null,
      lrf: r.od_mask_lrf ?? null, iprf: r.od_mask_iprf ?? null,
    },
    maskingLeft: {
      va: r.oe_mask_va ?? null, vo: r.oe_mask_vo ?? null,
      lrf: r.oe_mask_lrf ?? null, iprf: r.oe_mask_iprf ?? null,
    },
    hearingLossType: (r.ds_tipo_od as HearingLossType) ?? null,
    hearingLossGrade: (r.ds_class_od as HearingLossGrade) ?? null,
    conclusion: r.ds_conclusao ?? '',
    observations: '',
    chiefComplaint: '', // Preenchido no componente principal via exameService
  }
}

function dataToPayload(
  data: AudiometryData,
  cdPaciente: number,
  cdAtendimento: number | null,
  ptaRight: number | null,
  ptaLeft: number | null,
  nmPaciente: string,
  dtNascimento: string | null,
): ExameAudiometriaCreate {
  const ac = data.rightEar.airConduction
  const bc = data.rightEar.boneConduction
  const acL = data.leftEar.airConduction
  const bcL = data.leftEar.boneConduction
  return {
    id_paciente: cdPaciente,
    nm_paciente: nmPaciente,
    dt_nascimento_paciente: dtNascimento,
    id_atendimento: cdAtendimento,
    od_va_250: ac[250] ?? null, od_va_500: ac[500] ?? null,
    od_va_750: ac[750] ?? null, od_va_1000: ac[1000] ?? null,
    od_va_1500: ac[1500] ?? null, od_va_2000: ac[2000] ?? null,
    od_va_3000: ac[3000] ?? null, od_va_4000: ac[4000] ?? null,
    od_va_6000: ac[6000] ?? null, od_va_8000: ac[8000] ?? null,
    od_vo_500: bc[500] ?? null, od_vo_1000: bc[1000] ?? null,
    od_vo_2000: bc[2000] ?? null, od_vo_3000: bc[3000] ?? null, od_vo_4000: bc[4000] ?? null,
    oe_va_250: acL[250] ?? null, oe_va_500: acL[500] ?? null,
    oe_va_750: acL[750] ?? null, oe_va_1000: acL[1000] ?? null,
    oe_va_1500: acL[1500] ?? null, oe_va_2000: acL[2000] ?? null,
    oe_va_3000: acL[3000] ?? null, oe_va_4000: acL[4000] ?? null,
    oe_va_6000: acL[6000] ?? null, oe_va_8000: acL[8000] ?? null,
    oe_vo_500: bcL[500] ?? null, oe_vo_1000: bcL[1000] ?? null,
    oe_vo_2000: bcL[2000] ?? null, oe_vo_3000: bcL[3000] ?? null, oe_vo_4000: bcL[4000] ?? null,
    od_lrf: data.speechRight.srt, od_iprf_mon: data.speechRight.irf,
    od_iprf_int: data.speechRight.irfIntensity,
    od_iprf_dis: data.speechRight.irfDis, od_iprf_dis_db: data.speechRight.irfDisDb,
    od_iprf_tri: data.speechRight.irfTri, od_iprf_tri_db: data.speechRight.irfTriDb,
    od_sdt: data.speechRight.sdt,
    oe_lrf: data.speechLeft.srt, oe_iprf_mon: data.speechLeft.irf,
    oe_iprf_int: data.speechLeft.irfIntensity,
    oe_iprf_dis: data.speechLeft.irfDis, oe_iprf_dis_db: data.speechLeft.irfDisDb,
    oe_iprf_tri: data.speechLeft.irfTri, oe_iprf_tri_db: data.speechLeft.irfTriDb,
    oe_sdt: data.speechLeft.sdt,
    od_mask_va: data.maskingRight.va, od_mask_vo: data.maskingRight.vo,
    od_mask_lrf: data.maskingRight.lrf, od_mask_iprf: data.maskingRight.iprf,
    oe_mask_va: data.maskingLeft.va, oe_mask_vo: data.maskingLeft.vo,
    oe_mask_lrf: data.maskingLeft.lrf, oe_mask_iprf: data.maskingLeft.iprf,
    od_va_250_nr: ac[250] != null && data.rightEar.airNR?.[250] ? 1 : 0,
    od_va_500_nr: ac[500] != null && data.rightEar.airNR?.[500] ? 1 : 0,
    od_va_750_nr: ac[750] != null && data.rightEar.airNR?.[750] ? 1 : 0,
    od_va_1000_nr: ac[1000] != null && data.rightEar.airNR?.[1000] ? 1 : 0,
    od_va_1500_nr: ac[1500] != null && data.rightEar.airNR?.[1500] ? 1 : 0,
    od_va_2000_nr: ac[2000] != null && data.rightEar.airNR?.[2000] ? 1 : 0,
    od_va_3000_nr: ac[3000] != null && data.rightEar.airNR?.[3000] ? 1 : 0,
    od_va_4000_nr: ac[4000] != null && data.rightEar.airNR?.[4000] ? 1 : 0,
    od_va_6000_nr: ac[6000] != null && data.rightEar.airNR?.[6000] ? 1 : 0,
    od_va_8000_nr: ac[8000] != null && data.rightEar.airNR?.[8000] ? 1 : 0,
    od_vo_500_nr: bc[500] != null && data.rightEar.boneNR?.[500] ? 1 : 0,
    od_vo_1000_nr: bc[1000] != null && data.rightEar.boneNR?.[1000] ? 1 : 0,
    od_vo_2000_nr: bc[2000] != null && data.rightEar.boneNR?.[2000] ? 1 : 0,
    od_vo_3000_nr: bc[3000] != null && data.rightEar.boneNR?.[3000] ? 1 : 0,
    od_vo_4000_nr: bc[4000] != null && data.rightEar.boneNR?.[4000] ? 1 : 0,
    oe_va_250_nr: acL[250] != null && data.leftEar.airNR?.[250] ? 1 : 0,
    oe_va_500_nr: acL[500] != null && data.leftEar.airNR?.[500] ? 1 : 0,
    oe_va_750_nr: acL[750] != null && data.leftEar.airNR?.[750] ? 1 : 0,
    oe_va_1000_nr: acL[1000] != null && data.leftEar.airNR?.[1000] ? 1 : 0,
    oe_va_1500_nr: acL[1500] != null && data.leftEar.airNR?.[1500] ? 1 : 0,
    oe_va_2000_nr: acL[2000] != null && data.leftEar.airNR?.[2000] ? 1 : 0,
    oe_va_3000_nr: acL[3000] != null && data.leftEar.airNR?.[3000] ? 1 : 0,
    oe_va_4000_nr: acL[4000] != null && data.leftEar.airNR?.[4000] ? 1 : 0,
    oe_va_6000_nr: acL[6000] != null && data.leftEar.airNR?.[6000] ? 1 : 0,
    oe_va_8000_nr: acL[8000] != null && data.leftEar.airNR?.[8000] ? 1 : 0,
    oe_vo_500_nr: bcL[500] != null && data.leftEar.boneNR?.[500] ? 1 : 0,
    oe_vo_1000_nr: bcL[1000] != null && data.leftEar.boneNR?.[1000] ? 1 : 0,
    oe_vo_2000_nr: bcL[2000] != null && data.leftEar.boneNR?.[2000] ? 1 : 0,
    oe_vo_3000_nr: bcL[3000] != null && data.leftEar.boneNR?.[3000] ? 1 : 0,
    oe_vo_4000_nr: bcL[4000] != null && data.leftEar.boneNR?.[4000] ? 1 : 0,
    nr_media_od: ptaRight, nr_media_oe: ptaLeft,
    ds_class_od: data.hearingLossGrade ?? null,
    ds_class_oe: data.hearingLossGrade ?? null,
    ds_tipo_od: data.hearingLossType ?? null,
    ds_tipo_oe: data.hearingLossType ?? null,
    ds_conclusao: data.conclusion || null,
    ds_observacoes: data.observations || null,
    ds_queixa_principal: data.chiefComplaint || null,
    fl_cae_od_obstruido: 0,
    fl_cae_oe_obstruido: 0,
  }
}

// ── Componente ────────────────────────────────────────────────────────────────

interface AudiometriaPageProps {
  cdPaciente?: number | null
  cdAtendimento?: number | null
}

function toPositiveInt(value: string | null): number | null {
  if (!value) return null
  const n = Number(value)
  return Number.isFinite(n) && n > 0 ? n : null
}

export default function AudiometriaPage({ cdPaciente: cdPacienteProp, cdAtendimento: cdAtendimentoProp }: AudiometriaPageProps) {
  const { notification } = App.useApp()
  const [searchParams] = useSearchParams()

  // Exame existente a visualizar/gerenciar (via ?idExame=).
  const idExameParam = toPositiveInt(searchParams.get('idExame'))

  // Identificação do paciente: prioriza props, depois query string, senão vazio.
  // Sem isso os botões de ação ficavam permanentemente desabilitados.
  const [cdPaciente, setCdPaciente] = useState<number | null>(
    cdPacienteProp ?? toPositiveInt(searchParams.get('cdPaciente')),
  )
  const [cdAtendimento, setCdAtendimento] = useState<number | null>(
    cdAtendimentoProp ?? toPositiveInt(searchParams.get('cdAtendimento')),
  )
  const [nmPaciente, setNmPaciente] = useState('')
  const [dtNascimento, setDtNascimento] = useState<string | null>(null)
  const [pacientesOptions, setPacientesOptions] = useState<{ value: number; label: string }[]>([])
  const [pacientesLoading, setPacientesLoading] = useState(false)
  const [semPacientes, setSemPacientes] = useState(false)

  const [data, setData] = useState<AudiometryData>(emptyData())
  const [idExame, setIdExame] = useState<number | null>(idExameParam)
  const [status, setStatus] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [generatingPdf, setGeneratingPdf] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [dataOriginal, setDataOriginal] = useState<AudiometryData>(emptyData())

  const ptaRight = calculatePTA(data.rightEar)
  const ptaLeft = calculatePTA(data.leftEar)
  const gradeRight = ptaRight !== null ? classifyHearingLoss(ptaRight) : null
  const gradeLeft = ptaLeft !== null ? classifyHearingLoss(ptaLeft) : null
  const isFinalizado = status === 'FINALIZADO'
  const isDisabled = isFinalizado && !editMode
  const hasChiefComplaint = !!data.chiefComplaint && data.chiefComplaint.trim() !== ''
  const hasPatientName = !!nmPaciente && nmPaciente.trim() !== ''

  // Atualiza o prontuário/atendimento sem limpar os demais campos.
  function handlePacienteChange(value: number | null) {
    setCdPaciente(value)
    if (value) {
      const p = pacientesOptions.find((o) => o.value === value)
      if (p) {
        // Extrair nome do label (antes do parênteses)
        const nome = p.label.split(' (')[0]
        setNmPaciente(nome)
      }
      buscarPacientePorId(value).then((paciente) => {
        setNmPaciente(paciente.nm_paciente)
        setDtNascimento(paciente.dt_nascimento ?? null)
      }).catch(() => {/* silencioso */})
    }
  }

  function handleAtendimentoChange(value: number | null) {
    setCdAtendimento(value)
  }

  // Carrega exame existente ao abrir (por idExame ou por atendimento)
  useEffect(() => {
    const carregar = (exame: Awaited<ReturnType<typeof buscarExamePorId>> | null) => {
      if (exame?.resultado_audio) {
        const dadosCarregados = resultadoToData(exame.resultado_audio)
        dadosCarregados.chiefComplaint = exame.ds_queixa_principal ?? ''
        setData(dadosCarregados)
        setDataOriginal(dadosCarregados)
        setIdExame(exame.id_exame)
        setStatus(exame.ds_status)
        setNmPaciente(exame.nm_paciente ?? '')
        setDtNascimento(exame.dt_nascimento_paciente ?? null)
        if (exame.id_paciente) setCdPaciente(exame.id_paciente)
        if (exame.id_atendimento) setCdAtendimento(exame.id_atendimento)
      }
    }

    if (idExameParam) {
      setLoading(true)
      buscarExamePorId(idExameParam)
        .then(carregar)
        .catch(() => notification.warning({ message: 'Exame não encontrado.' }))
        .finally(() => setLoading(false))
      return
    }

    if (!cdAtendimento) return
    setLoading(true)
    buscarExamePorAtendimento(cdAtendimento)
      .then(carregar)
      .catch(() => {/* sem exame existente */ })
      .finally(() => setLoading(false))
  }, [idExameParam, cdAtendimento])

  // Carrega lista de pacientes para o Select de identificação
  useEffect(() => {
    setPacientesLoading(true)
    buscarPacientes()
      .then((res) => {
        const items = res.items ?? []
        setSemPacientes(items.length === 0)
        setPacientesOptions(
          items.map((p) => ({
            value: p.id_paciente,
            label: `${p.nm_paciente} (${p.ds_documento || 'sem documento'})`,
          }))
        )
      })
      .catch(() => {
        setSemPacientes(true)
        setPacientesOptions([])
      })
      .finally(() => setPacientesLoading(false))
  }, [])

  async function salvar() {
    if (!hasPatientName) {
      notification.warning({ message: 'O Nome do Paciente é obrigatório para salvar o exame.' })
      return
    }
    if (!data.chiefComplaint || data.chiefComplaint.trim() === '') {
      notification.warning({ message: 'A Queixa Principal é obrigatória para salvar o exame.' })
      return
    }
    if (!cdPaciente) {
      notification.warning({ message: 'Paciente não identificado.' })
      return
    }
    setSaving(true)
    try {
      const payload = dataToPayload(
        data,
        cdPaciente,
        cdAtendimento ?? null,
        ptaRight,
        ptaLeft,
        nmPaciente.trim(),
        dtNascimento,
      )
      let exame
      if (idExame) {
        // Se em modo de edição de exame finalizado, use a função de alteração
        if (editMode && isFinalizado) {
          exame = await alterarExameFinalizadoAudiometria(idExame, payload)
          if (isPostHogConfigured) {
            posthog.capture('finalized_exam_updated')
          }
          setEditMode(false)
          setDataOriginal(data)
          notification.success({ message: 'Exame alterado com sucesso. Status mantido como FINALIZADO.' })
        } else {
          exame = await atualizarExameAudiometria(idExame, payload)
          if (isPostHogConfigured) {
            posthog.capture('exam_draft_saved', { action: 'updated' })
          }
          notification.success({ message: 'Exame salvo como rascunho.' })
        }
      } else {
        exame = await criarExameAudiometria(payload)
        if (isPostHogConfigured) {
          posthog.capture('exam_draft_saved', { action: 'created' })
        }
        setIdExame(exame.id_exame)
        notification.success({ message: 'Exame salvo como rascunho.' })
      }
      setStatus(exame.ds_status)
    } catch {
      notification.error({ message: 'Erro ao salvar o exame.' })
    } finally {
      setSaving(false)
    }
  }

  async function finalizar() {
    if (!hasPatientName) {
      notification.warning({ message: 'O Nome do Paciente é obrigatório para finalizar o exame.' })
      return
    }
    if (!data.chiefComplaint || data.chiefComplaint.trim() === '') {
      notification.warning({ message: 'A Queixa Principal é obrigatória para finalizar o exame.' })
      return
    }
    if (!idExame) { await salvar(); return }
    setSaving(true)
    try {
      const exame = await finalizarExame(idExame)
      if (isPostHogConfigured) {
        posthog.capture('exam_finalized')
      }
      setStatus(exame.ds_status)
      setEditMode(false)
      setDataOriginal(data)
      notification.success({ message: 'Exame finalizado com sucesso.' })
    } catch {
      notification.error({ message: 'Erro ao finalizar o exame.' })
    } finally {
      setSaving(false)
    }
  }

  function alterarExame() {
    setEditMode(true)
    notification.info({ message: 'Modo de edição ativado — Faça as correções necessárias.' })
  }

  function cancelarEdicao() {
    setData(dataOriginal)
    setEditMode(false)
    notification.info({ message: 'Edições descartadas. Os dados originais foram restaurados.' })
  }

  async function gerarPdf() {
    if (!idExame) {
      notification.warning({ message: 'Salve o exame antes de gerar o laudo.' })
      return
    }
    setGeneratingPdf(true)
    try {
      const blob = await gerarLaudoPdf(idExame)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `laudo_audiometria_${idExame}.pdf`
      a.click()
      URL.revokeObjectURL(url)
      if (isPostHogConfigured) {
        posthog.capture('exam_report_downloaded')
      }
      notification.success({ message: 'Laudo gerado e salvo com sucesso.' })
    } catch {
      notification.error({ message: 'Erro ao gerar o laudo PDF.' })
    } finally {
      setGeneratingPdf(false)
    }
  }

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 48 }}>
        <Spin indicator={<LoadingOutlined style={{ fontSize: 32 }} spin />} />
        <div style={{ marginTop: 12, color: '#888' }}>Carregando exame existente...</div>
      </div>
    )
  }

  return (
    <div style={{ padding: '0 8px' }}>
      {/* Identificação do Paciente */}
      <Card
        style={{ marginBottom: 16, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)', borderLeft: '4px solid #667eea' }}
        size="small"
      >
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} md={12}>
            <Text strong style={{ display: 'block', marginBottom: 6 }}>
              <span style={{ color: '#ff4d4f' }}>*</span> Nome do Paciente
            </Text>
            {semPacientes ? (
              <Alert
                message="Nenhum paciente cadastrado"
                description="Cadastre um paciente primeiro no menu Pacientes antes de criar um exame de audiometria."
                type="warning"
                showIcon
                style={{ width: '100%' }}
              />
            ) : (
              <Select
                style={{ width: '100%' }}
                placeholder="Selecione o paciente"
                value={cdPaciente ?? undefined}
                onChange={handlePacienteChange}
                allowClear
                options={pacientesOptions}
                loading={pacientesLoading}
                status={!cdPaciente && !semPacientes ? 'warning' : undefined}
                filterOption={false}
              >
                {pacientesOptions.map((opt) => (
                  <Select.Option key={opt.value} value={opt.value}>
                    {opt.label}
                  </Select.Option>
                ))}
              </Select>
            )}
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Text strong style={{ display: 'block', marginBottom: 6 }}>Data de Nascimento</Text>
            <DatePicker
              style={{ width: '100%' }}
              format="DD/MM/YYYY"
              placeholder="Nascimento"
              value={dtNascimento ? dayjs(dtNascimento) : null}
              onChange={(d) => setDtNascimento(d ? d.format('YYYY-MM-DD') : null)}
              maxDate={dayjs()}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Text strong style={{ display: 'block', marginBottom: 6 }}>
              <span style={{ color: '#ff4d4f' }}>*</span> Prontuário
            </Text>
            <InputNumber
              style={{ width: '100%' }}
              min={1}
              controls={false}
              placeholder="Prontuário"
              value={cdPaciente ?? undefined}
              onChange={(v) => handlePacienteChange(typeof v === 'number' ? v : null)}
              status={!cdPaciente ? 'warning' : undefined}
            />
          </Col>
          <Col xs={24} sm={12} md={6}>
            <Text strong style={{ display: 'block', marginBottom: 6 }}>Atendimento (opcional)</Text>
            <InputNumber
              style={{ width: '100%' }}
              min={1}
              controls={false}
              placeholder="Atendimento"
              value={cdAtendimento ?? undefined}
              onChange={(v) => handleAtendimentoChange(typeof v === 'number' ? v : null)}
            />
          </Col>
          <Col xs={24}>
            <Text type="secondary" style={{ fontSize: 13 }}>
              {hasPatientName && cdPaciente
                ? 'Paciente identificado. Preencha a queixa e os limiares para habilitar Salvar/Finalizar.'
                : 'Informe o nome e o prontuário do paciente para habilitar Salvar e Finalizar o exame.'}
            </Text>
          </Col>
        </Row>
      </Card>

      {/* Status do exame */}
      {status && (
        <Alert
          style={{ marginBottom: 16 }}
          type={isFinalizado ? 'success' : 'info'}
          showIcon
          message={
            isFinalizado
              ? 'Exame finalizado — somente leitura'
              : `Exame em rascunho (ID: ${idExame})`
          }
        />
      )}

      {/* Referência OMS */}
      <Alert
        type="info"
        showIcon
        style={{ marginBottom: 16 }}
        message="Referência: Classificação de acordo com a Organização Mundial de Saúde, 2021 — média quadritonal."
      />

      {/* Queixa Principal */}
      <Card style={{ marginBottom: 24, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)', borderLeft: '4px solid #f39c12' }}>
        <Title level={5}><span style={{ color: '#ff4d4f' }}>*</span> Queixa Principal</Title>
        <TextArea
          rows={3}
          maxLength={500}
          showCount
          disabled={isDisabled}
          value={data.chiefComplaint}
          onChange={(e) => setData({ ...data, chiefComplaint: e.target.value })}
          placeholder="Digite a queixa principal relatada pelo paciente (obrigatório para finalização)..."
          style={{ resize: 'vertical' }}
        />
      </Card>

      {/* Audiograma */}
      <Card style={{ marginBottom: 32, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' }}>
        <AudiogramChart
          rightEar={data.rightEar}
          leftEar={data.leftEar}
          maskingRight={data.maskingRight}
          maskingLeft={data.maskingLeft}
        />
      </Card>

      {/* Limiares e Logoaudiometria */}
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)', borderLeft: '4px solid #e74c3c' }}>
            <ThresholdInput
              label="Orelha Direita (OD)"
              color="#e74c3c"
              thresholds={data.rightEar}
              onChange={(rightEar) => setData({ ...data, rightEar })}
              disabled={isDisabled}
            />
            <SpeechAudiometryInput
              label="Orelha Direita"
              color="#e74c3c"
              data={data.speechRight}
              masking={data.maskingRight}
              onChange={(speechRight) => setData({ ...data, speechRight })}
              onMaskingChange={(maskingRight) => setData({ ...data, maskingRight })}
              disabled={isFinalizado}
            />
            {ptaRight !== null && (
              <div style={{ marginTop: 16, padding: '12px', backgroundColor: '#fafafa', borderRadius: 6 }}>
                <Text strong>Média Quadritonal: {ptaRight} dBHL</Text>{' '}
                <Tag color={gradeRight === 'Normal' ? 'green' : 'orange'}>{gradeRight}</Tag>
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card style={{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)', borderLeft: '4px solid #2980b9' }}>
            <ThresholdInput
              label="Orelha Esquerda (OE)"
              color="#2980b9"
              thresholds={data.leftEar}
              onChange={(leftEar) => setData({ ...data, leftEar })}
              disabled={isDisabled}
            />
            <SpeechAudiometryInput
              label="Orelha Esquerda"
              color="#2980b9"
              data={data.speechLeft}
              masking={data.maskingLeft}
              onChange={(speechLeft) => setData({ ...data, speechLeft })}
              onMaskingChange={(maskingLeft) => setData({ ...data, maskingLeft })}
              disabled={isFinalizado}
            />
            {ptaLeft !== null && (
              <div style={{ marginTop: 16, padding: '12px', backgroundColor: '#fafafa', borderRadius: 6 }}>
                <Text strong>Média Quadritonal: {ptaLeft} dBHL</Text>{' '}
                <Tag color={gradeLeft === 'Normal' ? 'green' : 'orange'}>{gradeLeft}</Tag>
              </div>
            )}
          </Card>
        </Col>
      </Row>

      <Divider style={{ margin: '32px 0' }} />

      {/* Classificação */}
      <Card style={{ marginBottom: 24, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' }}>
        <Title level={5}>Classificação Audiológica</Title>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} md={12}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>Tipo de Perda</Text>
            <Select
              allowClear
              disabled={isDisabled}
              placeholder="Selecione o tipo de perda"
              value={data.hearingLossType}
              onChange={(v: HearingLossType | null) => setData({ ...data, hearingLossType: v })}
              options={[
                { label: 'Sem perda auditiva', value: 'Normal' },
                { label: 'Perda auditiva condutiva', value: 'Condutiva' },
                { label: 'Perda auditiva neurossensorial', value: 'Sensorioneural' },
                { label: 'Perda auditiva mista', value: 'Mista' },
              ]}
              style={{ width: '100%' }}
            />
          </Col>
          <Col xs={24} sm={12} md={12}>
            <Text strong style={{ display: 'block', marginBottom: 8 }}>Grau de Perda</Text>
            <Select
              allowClear
              disabled={isDisabled}
              placeholder="Selecione o grau de perda"
              value={data.hearingLossGrade}
              onChange={(v: HearingLossGrade | null) => setData({ ...data, hearingLossGrade: v })}
              options={[
                { label: 'Audição normal', value: 'Normal' },
                { label: 'Perda auditiva de grau leve', value: 'Leve' },
                { label: 'Perda auditiva de grau moderado', value: 'Moderada' },
                { label: 'Perda auditiva de grau moderadamente severo', value: 'Moderadamente Severa' },
                { label: 'Perda auditiva de grau severo', value: 'Severa' },
                { label: 'Perda auditiva de grau profundo', value: 'Profunda' },
              ]}
              style={{ width: '100%' }}
            />
          </Col>
        </Row>
      </Card>

      {/* Conclusão */}
      <Card style={{ marginTop: 24, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' }}>
        <Title level={5}>Conclusão Clínica</Title>
        <TextArea
          rows={4}
          disabled={isDisabled}
          value={data.conclusion}
          onChange={(e) => setData({ ...data, conclusion: e.target.value })}
          placeholder="Digite a conclusão clínica do exame de audiometria..."
          style={{ resize: 'vertical' }}
        />
      </Card>

      {/* Observações */}
      <Card style={{ marginTop: 16, boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)' }}>
        <Title level={5}>Comentários / Observações</Title>
        <TextArea
          rows={3}
          disabled={isDisabled}
          value={data.observations}
          onChange={(e) => setData({ ...data, observations: e.target.value })}
          placeholder="Observações adicionais sobre o exame..."
          style={{ resize: 'vertical' }}
        />
      </Card>

      {/* Alerta de edição em exame finalizado */}
      {editMode && isFinalizado && (
        <Alert
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Modo de edição ativo"
          description="Seu exame será mantido em status FINALIZADO após salvar as alterações."
        />
      )}

      {/* Ações */}
      <Card style={{ marginTop: 24, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <Space wrap>
          {/* Botões normais (rascunho ou edição de finalizado) */}
          {!isFinalizado || editMode ? (
            <>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                loading={saving}
                disabled={!cdPaciente || !hasPatientName}
                onClick={salvar}
              >
                Salvar {editMode ? 'Alterações' : 'Rascunho'}
              </Button>
              {!editMode && (
                <Button
                  type="default"
                  icon={<CheckCircleOutlined />}
                  loading={saving}
                  disabled={!cdPaciente || !hasPatientName || !hasChiefComplaint}
                  onClick={finalizar}
                >
                  Finalizar Exame
                </Button>
              )}
              {editMode && (
                <Button
                  danger
                  icon={<CloseOutlined />}
                  onClick={cancelarEdicao}
                >
                  Cancelar Edição
                </Button>
              )}
            </>
          ) : null}

          {/* Botão de alterar exame finalizado */}
          {isFinalizado && !editMode && (
            <Button
              type="primary"
              danger
              icon={<EditOutlined />}
              onClick={alterarExame}
            >
              Alterar Exame Finalizado
            </Button>
          )}

          {/* Botão PDF (sempre disponível se finalizado) */}
          <Button
            icon={<FilePdfOutlined />}
            loading={generatingPdf}
            disabled={!isFinalizado}
            onClick={gerarPdf}
          >
            Gerar Laudo PDF
          </Button>
        </Space>
      </Card>
    </div>
  )
}