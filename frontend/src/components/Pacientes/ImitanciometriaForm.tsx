import { Form, Input, Select, Button, Space, Divider, Row, Col, Card, Alert, Tooltip, Typography, Badge, Tag } from 'antd'
import { PlusOutlined, MinusOutlined, CopyOutlined } from '@ant-design/icons'
import { useState, useMemo, useEffect } from 'react'
import type {
  ImitanciometriaCreate,
  ImitanciometriaUpdate,
  ImitanciometriaCorrecao,
  ImitanciometriaResponse,
  ImitanciometriaMedidaCreate,
  TipoImitanciometria,
} from '@/types/imitanciometria'

const { Option } = Select
const { TextArea: TextAreaComp } = Input
const { Title } = Typography

const TIPO_IMITANCIOMETRIA_OPCOES = [
  { value: 'TIMPANOMETRIA', label: 'Timpanometria' },
  { value: 'REFLEXOS_ACUSTICOS', label: 'Reflexos Acústicos' },
] as const

const LATERALIDADE_OPCOES = [
  { value: 'OD', label: 'OD (Orelha Direita)' },
  { value: 'OE', label: 'OE (Orelha Esquerda)' },
] as const

const ESTADO_MEDIDA_OPCOES = [
  { value: 'REALIZADO', label: 'Realizado' },
  { value: 'NAO_REALIZADO', label: 'Não Realizado' },
  { value: 'IMPEDIDO', label: 'Impedido' },
  { value: 'INCOMPATIVEL', label: 'Incompatível' },
  { value: 'NAO_MENSURAVEL', label: 'Não Mensurável' },
  { value: 'AUSENTE', label: 'Ausente' },
] as const

const TIPO_REFLEXO_OPCOES = [
  { value: 'IPSILATERAL', label: 'Ipsilateral' },
  { value: 'CONTRALATERAL', label: 'Contralateral' },
] as const

const CLASSIFICACAO_CURVA_OPCOES = ['A', 'As', 'Ad', 'B', 'C'].map(o => ({ label: o, value: o }))
const FREQUENCIA_OPCOES = [500, 1000, 2000, 4000].map(o => ({ label: String(o), value: o }))

interface MedidaRow extends ImitanciometriaMedidaCreate {
  key: string
}

interface ImitanciometriaFormProps {
  initialValues?: Partial<ImitanciometriaCreate | ImitanciometriaUpdate | ImitanciometriaCorrecao>
  onFinish: (values: ImitanciometriaCreate | ImitanciometriaUpdate | ImitanciometriaCorrecao) => Promise<void>
  loading?: boolean
  isCorrecao?: boolean
  existingImitanciometria?: ImitanciometriaResponse
}

const TIMPANOMETRIA_FIELDS = ['nr_pressao_pico', 'nr_compliance', 'nr_volume_equivalente', 'nr_gradiente', 'ds_classificacao_curva']
const REFLEXOS_FIELDS = ['nr_frequencia', 'nr_nivel_db', 'ds_tipo_reflexo']

function getRelevantFields(tipo: string): string[] {
  if (tipo === 'TIMPANOMETRIA') return TIMPANOMETRIA_FIELDS
  if (tipo === 'REFLEXOS_ACUSTICOS') return REFLEXOS_FIELDS
  return [...TIMPANOMETRIA_FIELDS, ...REFLEXOS_FIELDS]
}

function MedidaCard({ medida, index, tipoPrincipal, onChange, onRemove }: {
  medida: MedidaRow
  index: number
  tipoPrincipal: TipoImitanciometria
  onChange: (key: string, field: string, value: any) => void
  onRemove: (key: string) => void
}) {
  const tipoAvaliacao = medida.ds_tipo_avaliacao || tipoPrincipal
  const isTimpanometria = tipoAvaliacao === 'TIMPANOMETRIA'
  const isReflexos = tipoAvaliacao === 'REFLEXOS_ACUSTICOS'
  const relevantFields = getRelevantFields(tipoAvaliacao)

  return (
    <Card
      key={medida.key}
      style={{ marginBottom: 16, background: '#fafafa', border: '1px solid #e8e8e8' }}
      size="small"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
        <Space>
          <Title level={5} style={{ margin: 0 }}>Medida #{index + 1}</Title>
          <Badge status={isTimpanometria ? 'processing' : isReflexos ? 'success' : 'default'} text={isTimpanometria ? 'Timpanometria' : isReflexos ? 'Reflexos Acústicos' : '—'} />
          <Tag color={medida.ds_lateralidade === 'OD' ? 'cyan' : 'magenta'}>{medida.ds_lateralidade}</Tag>
        </Space>
        <Tooltip title="Remover medida">
          <Button type="text" danger size="small" icon={<MinusOutlined />} onClick={() => onRemove(medida.key)} />
        </Tooltip>
      </div>

      <Row gutter={[16, 12]}>
        <Col xs={24} sm={12} lg={6}>
          <Form.Item name={[medida.key, 'ds_tipo_avaliacao']} label="Tipo Avaliação" rules={[{ required: true }]}>
            <Select
              style={{ width: '100%' }}
              value={medida.ds_tipo_avaliacao}
              onChange={(val: string | number) => onChange(medida.key, 'ds_tipo_avaliacao', val)}
              options={TIPO_IMITANCIOMETRIA_OPCOES.map(o => ({ label: o.label, value: o.value }))}
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Form.Item name={[medida.key, 'ds_lateralidade']} label="Lateralidade" rules={[{ required: true }]}>
            <Select
              style={{ width: '100%' }}
              value={medida.ds_lateralidade}
              onChange={(val: string | number) => onChange(medida.key, 'ds_lateralidade', val)}
              options={LATERALIDADE_OPCOES.map(o => ({ label: o.label, value: o.value }))}
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Form.Item name={[medida.key, 'ds_estado']} label="Estado" rules={[{ required: true }]}>
            <Select
              style={{ width: '100%' }}
              value={medida.ds_estado}
              onChange={(val) => onChange(medida.key, 'ds_estado', val)}
              options={ESTADO_MEDIDA_OPCOES.map(o => ({ label: o.label, value: o.value }))}
            />
          </Form.Item>
        </Col>

        {relevantFields.includes('nr_pressao_pico') && (
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name={[medida.key, 'nr_pressao_pico']} label="Pressão Pico (daPa)">
              <Input type="number" step={0.1} placeholder="Ex: -100" style={{ width: '100%' }} value={medida.nr_pressao_pico ?? ''}
                onChange={(e) => onChange(medida.key, 'nr_pressao_pico', e.target.value ? parseFloat(e.target.value) : undefined)} />
            </Form.Item>
          </Col>
        )}

        {relevantFields.includes('nr_compliance') && (
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name={[medida.key, 'nr_compliance']} label="Compliance (ml/mmho)">
              <Input type="number" step={0.01} placeholder="Ex: 0.85" style={{ width: '100%' }} value={medida.nr_compliance ?? ''}
                onChange={(e) => onChange(medida.key, 'nr_compliance', e.target.value ? parseFloat(e.target.value) : undefined)} />
            </Form.Item>
          </Col>
        )}

        {relevantFields.includes('nr_volume_equivalente') && (
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name={[medida.key, 'nr_volume_equivalente']} label="Vol. Equiv. (ml)">
              <Input type="number" step={0.01} placeholder="Ex: 1.2" style={{ width: '100%' }} value={medida.nr_volume_equivalente ?? ''}
                onChange={(e) => onChange(medida.key, 'nr_volume_equivalente', e.target.value ? parseFloat(e.target.value) : undefined)} />
            </Form.Item>
          </Col>
        )}

        {relevantFields.includes('nr_gradiente') && (
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name={[medida.key, 'nr_gradiente']} label="Gradiente (daPa)">
              <Input type="number" step={0.1} placeholder="Ex: 120" style={{ width: '100%' }} value={medida.nr_gradiente ?? ''}
                onChange={(e) => onChange(medida.key, 'nr_gradiente', e.target.value ? parseFloat(e.target.value) : undefined)} />
            </Form.Item>
          </Col>
        )}

        {relevantFields.includes('ds_classificacao_curva') && (
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name={[medida.key, 'ds_classificacao_curva']} label="Classif. Curva">
              <Select style={{ width: '100%' }} value={medida.ds_classificacao_curva}
                onChange={(val: string | number) => onChange(medida.key, 'ds_classificacao_curva', val)}
                allowClear placeholder="Selecione" options={CLASSIFICACAO_CURVA_OPCOES} />
            </Form.Item>
          </Col>
        )}

        {relevantFields.includes('nr_frequencia') && (
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name={[medida.key, 'nr_frequencia']} label="Freq. (Hz)">
              <Select style={{ width: '100%' }} value={medida.nr_frequencia?.toString()}
                onChange={(val: string | number) => onChange(medida.key, 'nr_frequencia', val ? parseInt(val as string) : undefined)}
                allowClear placeholder="—" options={FREQUENCIA_OPCOES} />
            </Form.Item>
          </Col>
        )}

        {relevantFields.includes('nr_nivel_db') && (
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name={[medida.key, 'nr_nivel_db']} label="Nível (dB HL)">
              <Input type="number" min={0} max={120} placeholder="Ex: 80" style={{ width: '100%' }} value={medida.nr_nivel_db ?? ''}
                onChange={(e) => onChange(medida.key, 'nr_nivel_db', e.target.value ? parseInt(e.target.value) : undefined)} />
            </Form.Item>
          </Col>
        )}

        {relevantFields.includes('ds_tipo_reflexo') && (
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name={[medida.key, 'ds_tipo_reflexo']} label="Tipo Reflexo">
              <Select style={{ width: '100%' }} value={medida.ds_tipo_reflexo}
                onChange={(val: string | number) => onChange(medida.key, 'ds_tipo_reflexo', val)}
                allowClear placeholder="—" options={TIPO_REFLEXO_OPCOES.map(o => ({ label: o.label, value: o.value }))} />
            </Form.Item>
          </Col>
        )}

        <Col xs={24} sm={12} lg={12}>
          <Form.Item name={[medida.key, 'ds_observacoes']} label="Observações">
            <Input placeholder="Observações da medida" style={{ width: '100%' }} value={medida.ds_observacoes ?? ''}
              onChange={(e) => onChange(medida.key, 'ds_observacoes', e.target.value)} />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  )
}

export default function ImitanciometriaForm({
  initialValues = {},
  onFinish,
  loading = false,
  isCorrecao = false,
  existingImitanciometria,
}: ImitanciometriaFormProps) {
  const [form] = Form.useForm()
  const [medidas, setMedidas] = useState<MedidaRow[]>([])
  const [tipoPrincipal, setTipoPrincipal] = useState<TipoImitanciometria>('TIMPANOMETRIA')

  const defaultValues = useMemo(() => ({
    id_equipamento: undefined,
    ds_calibracao: '',
    ds_tipo: 'TIMPANOMETRIA' as TipoImitanciometria,
    ds_condicao_meato_od: '',
    ds_condicao_meato_oe: '',
    ds_observacoes: '',
    id_triagem_relacionada: undefined,
    id_exame_relacionado: undefined,
    ...(isCorrecao && { ds_motivo_correcao: '' }),
    ...initialValues,
  }), [initialValues, isCorrecao])

  useEffect(() => {
    if (existingImitanciometria && !form.getFieldsValue(true).ds_tipo) {
      form.setFieldsValue({
        id_equipamento: existingImitanciometria.id_equipamento,
        ds_calibracao: existingImitanciometria.ds_calibracao || '',
        ds_tipo: existingImitanciometria.ds_tipo,
        ds_condicao_meato_od: existingImitanciometria.ds_condicao_meato_od || '',
        ds_condicao_meato_oe: existingImitanciometria.ds_condicao_meato_oe || '',
        ds_observacoes: existingImitanciometria.ds_observacoes || '',
        id_triagem_relacionada: existingImitanciometria.id_triagem_relacionada,
        id_exame_relacionado: existingImitanciometria.id_exame_relacionado,
        ...(isCorrecao && { ds_motivo_correcao: '' }),
      })
      setTipoPrincipal(existingImitanciometria.ds_tipo)
      setMedidas(existingImitanciometria.medidas.map((m, i) => ({
        key: `medida-${i}`,
        ds_tipo_avaliacao: m.ds_tipo_avaliacao,
        ds_lateralidade: m.ds_lateralidade,
        nr_pressao_pico: m.nr_pressao_pico,
        nr_compliance: m.nr_compliance,
        nr_volume_equivalente: m.nr_volume_equivalente,
        nr_gradiente: m.nr_gradiente,
        ds_classificacao_curva: m.ds_classificacao_curva,
        nr_frequencia: m.nr_frequencia,
        nr_nivel_db: m.nr_nivel_db,
        ds_tipo_reflexo: m.ds_tipo_reflexo,
        ds_estado: m.ds_estado,
        ds_observacoes: m.ds_observacoes,
      })))
    }
  }, [existingImitanciometria, isCorrecao, form])

  const handleTipoChange = (value: TipoImitanciometria) => {
    setTipoPrincipal(value)
    form.setFieldsValue({ ds_tipo: value })
  }

  const addMedida = () => {
    const newMedida: MedidaRow = {
      key: `medida-${Date.now()}`,
      ds_tipo_avaliacao: tipoPrincipal,
      ds_lateralidade: 'OD',
      ds_estado: 'NAO_REALIZADO',
    }
    setMedidas([...medidas, newMedida])
  }

  const removeMedida = (key: string) => {
    setMedidas(medidas.filter(m => m.key !== key))
  }

  const handleMedidaChange = (key: string, field: string, value: any) => {
    setMedidas(medidas.map(m => m.key === key ? { ...m, [field]: value } : m))
  }

  const handleFinish = async (values: any) => {
    await onFinish({ ...values, medidas, ds_tipo: tipoPrincipal })
  }

  const hasMedidas = medidas.length > 0

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={handleFinish}
      initialValues={defaultValues}
      autoComplete="off"
      colon={false}
      labelAlign="left"
      labelWrap
    >
      <Alert
        message="Selecione o tipo principal da imitanciometria. As medidas seguirão esse tipo por padrão, mas podem ser alteradas individualmente."
        type="info"
        showIcon
        style={{ marginBottom: 20 }}
      />

      <Card title={<Title level={4} style={{ margin: 0 }}>Dados Principais</Title>} style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12} lg={6}>
            <Form.Item name="ds_tipo" label="Tipo de Imitanciometria *" rules={[{ required: true, message: 'Selecione o tipo' }]}>
              <Select
                value={tipoPrincipal}
                onChange={handleTipoChange}
                style={{ width: '100%' }}
                placeholder="Selecione o tipo"
                options={TIPO_IMITANCIOMETRIA_OPCOES.map(o => ({ label: o.label, value: o.value }))}
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Form.Item name="id_equipamento" label="Equipamento (ID)">
              <Input type="number" placeholder="ID do equipamento" style={{ width: '100%' }} min={1} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} lg={12}>
            <Form.Item name="ds_calibracao" label="Calibração / Identificação" rules={[{ max: 200, message: 'Máximo 200 caracteres' }]}>
              <Input placeholder="Ex: GSI TympStar v2, Interacoustics AT235..." showCount style={{ width: '100%' }} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Form.Item name="ds_condicao_meato_od" label="Cond. Meato OD" rules={[{ max: 100, message: 'Máximo 100 caracteres' }]}>
              <Input placeholder="Ex: Livre, Cerúmen, Perfuração, Tubo ventilação..." showCount style={{ width: '100%' }} />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12} lg={6}>
            <Form.Item name="ds_condicao_meato_oe" label="Cond. Meato OE" rules={[{ max: 100, message: 'Máximo 100 caracteres' }]}>
              <Input placeholder="Ex: Livre, Cerúmen, Perfuração, Tubo ventilação..." showCount style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      <Card title={<Title level={4} style={{ margin: 0 }}>Medidas <Tag color={tipoPrincipal === 'TIMPANOMETRIA' ? 'blue' : 'purple'} style={{ marginLeft: 8 }}>{tipoPrincipal === 'TIMPANOMETRIA' ? 'Timpanometria' : 'Reflexos Acústicos'}</Tag></Title>} style={{ marginBottom: 20 }}>
        <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Button type="dashed" icon={<PlusOutlined />} onClick={addMedida} block>
            Adicionar Medida ({tipoPrincipal === 'TIMPANOMETRIA' ? 'Timpanometria' : 'Reflexos'})
          </Button>
          {hasMedidas && (
            <Tooltip title="Copiar última medida">
              <Button icon={<CopyOutlined />} onClick={() => {
                const last = medidas[medidas.length - 1]
                setMedidas([...medidas, { ...last, key: `medida-${Date.now()}` }])
              }} />
            </Tooltip>
          )}
        </Space>

        {medidas.length === 0 ? (
          <Alert message="Nenhuma medida adicionada" description="Clique em 'Adicionar Medida' para começar a registrar os dados." type="info" showIcon />
        ) : (
          <Space direction="vertical" style={{ width: '100%' }} size={0}>
            {medidas.map((medida, index) => (
              <MedidaCard
                key={medida.key}
                medida={medida}
                index={index}
                tipoPrincipal={tipoPrincipal}
                onChange={handleMedidaChange}
                onRemove={removeMedida}
              />
            ))}
          </Space>
        )}
      </Card>

      <Card title={<Title level={4} style={{ margin: 0 }}>Observações</Title>} style={{ marginBottom: 20 }}>
        <Form.Item name="ds_observacoes" label="Observações Adicionais">
          <TextAreaComp rows={3} placeholder="Observações gerais sobre a imitanciometria..." showCount style={{ width: '100%' }} />
        </Form.Item>
      </Card>

      <Card title={<Title level={4} style={{ margin: 0 }}>Referências Opcionais</Title>} style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={12}>
            <Form.Item name="id_triagem_relacionada" label="Triagem Relacionada (ID)">
              <Input type="number" placeholder="ID da triagem auditiva relacionada" style={{ width: '100%' }} min={1} />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="id_exame_relacionado" label="Exame Relacionado (ID)">
              <Input type="number" placeholder="ID do exame de audiometria relacionado" style={{ width: '100%' }} min={1} />
            </Form.Item>
          </Col>
        </Row>
      </Card>

      {!isCorrecao && (
        <Form.Item name="ds_status" label="Status" rules={[{ required: true, message: 'Selecione o status' }]}>
          <Select style={{ width: '100%', maxWidth: 300 }}>
            <Option value="RASCUNHO">Rascunho</Option>
            <Option value="FINALIZADA">Finalizada</Option>
            <Option value="CORRIGIDA">Corrigida</Option>
            <Option value="ARQUIVADA">Arquivada</Option>
          </Select>
        </Form.Item>
      )}

      {isCorrecao && (
        <Form.Item name="ds_motivo_correcao" label="Motivo da Correção *" rules={[{ required: true, message: 'Informe o motivo da correção' }, { max: 1000, message: 'Máximo 1000 caracteres' }]}>
          <TextAreaComp rows={3} placeholder="Descreva o motivo da correção desta imitanciometria..." showCount style={{ width: '100%' }} />
        </Form.Item>
      )}

      <Divider />
      <Space>
        <Button type="primary" htmlType="submit" loading={loading} size="large" style={{ minWidth: 200 }}>
          {isCorrecao ? 'Criar Correção' : existingImitanciometria ? 'Salvar Alterações' : 'Registrar Imitanciometria'}
        </Button>
        <Button htmlType="button" onClick={() => { form.resetFields(); setMedidas([]); setTipoPrincipal('TIMPANOMETRIA'); }} size="large">
          Limpar Formulário
        </Button>
      </Space>
    </Form>
  )
}