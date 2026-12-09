import { Form, Input, Select, Button, Space, Divider, Row, Col, DatePicker, InputNumber } from 'antd'
import { useMemo } from 'react'
import type {
  DispositivoCreate,
  DispositivoUpdate,
  DispositivoResponse,
  StatusDispositivo,
  TipoOrigemDispositivo,
  Lateralidade,
} from '@/types/dispositivos'

const { TextArea: TextAreaComp } = Input
const { Option } = Select

const STATUS_OPCOES: { value: StatusDispositivo; label: string }[] = [
  { value: 'PRESCRITO', label: 'Prescrito' },
  { value: 'EM_TESTE', label: 'Em Teste' },
  { value: 'ENTREGUE', label: 'Entregue' },
  { value: 'AJUSTADO', label: 'Ajustado' },
  { value: 'EM_ACOMPANHAMENTO', label: 'Em Acompanhamento' },
  { value: 'EM_SUSPENSO', label: 'Suspenso' },
  { value: 'FINALIZADO', label: 'Finalizado' },
  { value: 'DEVOLVIDO', label: 'Devolvido' },
  { value: 'CANCELADO', label: 'Cancelado' },
]

const ORIGEM_OPCOES: { value: TipoOrigemDispositivo; label: string }[] = [
  { value: 'EXAME', label: 'Exame' },
  { value: 'TRIAGEM', label: 'Triagem' },
  { value: 'IMITANCIOMETRIA', label: 'Imitanciometria' },
  { value: 'QUEIXA', label: 'Queixa' },
  { value: 'RETORNO', label: 'Retorno' },
  { value: 'PLANO', label: 'Plano' },
  { value: 'ENCAMINHAMENTO', label: 'Encaminhamento' },
]

const LATERALIDADE_OPCOES: { value: Lateralidade; label: string }[] = [
  { value: 'OD', label: 'Orelha Direita (OD)' },
  { value: 'OE', label: 'Orelha Esquerda (OE)' },
  { value: 'BINAURAL', label: 'Binaural' },
]

interface DispositivoFormProps {
  initialValues?: Partial<DispositivoCreate | DispositivoUpdate | DispositivoResponse>
  onFinish: (values: DispositivoCreate | DispositivoUpdate) => Promise<void>
  loading?: boolean
  dispositivoExistente?: DispositivoResponse
}

export default function DispositivoForm({
  initialValues = {},
  onFinish,
  loading = false,
  dispositivoExistente,
}: DispositivoFormProps) {
  const [form] = Form.useForm()

  const mergedValues: Record<string, unknown> = {
    ds_fabricante: '',
    ds_modelo: '',
    ds_tipo: '',
    ds_lateralidade: 'BINAURAL',
    ds_numero_serie: '',
    ds_identificador_interno: '',
    ds_estilo_tecnologia: '',
    ds_canal_configuracao: '',
    dt_prescricao: undefined,
    dt_entrega: undefined,
    dt_inicio_uso: undefined,
    ds_status: 'PRESCRITO',
    ds_observacoes: '',
  }

  if (initialValues.ds_tipo_origem !== undefined) {
    mergedValues.ds_tipo_origem = initialValues.ds_tipo_origem
  }
  if (initialValues.id_origem !== undefined) {
    mergedValues.id_origem = initialValues.id_origem
  }

  if (dispositivoExistente) {
    mergedValues.ds_fabricante = dispositivoExistente.ds_fabricante || ''
    mergedValues.ds_modelo = dispositivoExistente.ds_modelo || ''
    mergedValues.ds_tipo = dispositivoExistente.ds_tipo || ''
    mergedValues.ds_lateralidade = dispositivoExistente.ds_lateralidade || 'BINAURAL'
    mergedValues.ds_numero_serie = dispositivoExistente.ds_numero_serie || ''
    mergedValues.ds_identificador_interno = dispositivoExistente.ds_identificador_interno || ''
    mergedValues.ds_estilo_tecnologia = dispositivoExistente.ds_estilo_tecnologia || ''
    mergedValues.ds_canal_configuracao = dispositivoExistente.ds_canal_configuracao || ''
    mergedValues.dt_prescricao = dispositivoExistente.dt_prescricao
    mergedValues.dt_entrega = dispositivoExistente.dt_entrega
    mergedValues.dt_inicio_uso = dispositivoExistente.dt_inicio_uso
    mergedValues.ds_status = dispositivoExistente.ds_status || 'PRESCRITO'
    mergedValues.ds_observacoes = dispositivoExistente.ds_observacoes || ''
    if (dispositivoExistente.ds_tipo_origem !== undefined) {
      mergedValues.ds_tipo_origem = dispositivoExistente.ds_tipo_origem
    }
    if (dispositivoExistente.id_origem !== undefined) {
      mergedValues.id_origem = dispositivoExistente.id_origem
    }
  }

  const defaultValues = useMemo(() => mergedValues, [
    JSON.stringify(mergedValues),
  ])

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={defaultValues}
      autoComplete="off"
    >
      <Form.Item name="ds_fabricante" label="Fabricante">
        <Input placeholder="Fabricante do dispositivo" />
      </Form.Item>
      <Form.Item name="ds_modelo" label="Modelo">
        <Input placeholder="Modelo do dispositivo" />
      </Form.Item>
      <Row gutter={[16, 0]}>
        <Col xs={24} sm={12} md={6}>
          <Form.Item name="ds_tipo" label="Tipo">
            <Input placeholder="Tipo do dispositivo (ex: BTE, ITE, CIC, IIC)" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Form.Item name="ds_lateralidade" label="Lateralidade">
            <Select>
              {LATERALIDADE_OPCOES.map((o) => (
                <Option key={o.value} value={o.value}>{o.label}</Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={[16, 0]}>
        <Col xs={24} sm={12} md={6}>
          <Form.Item name="ds_numero_serie" label="Número de Série">
            <Input placeholder="Número de série do fabricante" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Form.Item name="ds_identificador_interno" label="Identificador Interno">
            <Input placeholder="Identificador interno da clínica" />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={[16, 0]}>
        <Col xs={24} sm={12} md={8}>
          <Form.Item name="ds_estilo_tecnologia" label="Estilo/Tecnologia">
            <Input placeholder="Estilo e tecnologia (ex: recarregável, Bluetooth)" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item name="ds_canal_configuracao" label="Canal/Configuração">
            <Input placeholder="Canais e configuração de áudio" />
          </Form.Item>
        </Col>
      </Row>
      <Divider />
      <Row gutter={[16, 0]}>
        <Col xs={24} sm={12} md={6}>
          <Form.Item name="dt_prescricao" label="Data da Prescrição">
            <DatePicker picker="date" format="DD/MM/YYYY" placeholder="Selecione a data" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Form.Item name="dt_entrega" label="Data da Entrega">
            <DatePicker picker="date" format="DD/MM/YYYY" placeholder="Selecione a data" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Form.Item name="dt_inicio_uso" label="Início de Uso">
            <DatePicker picker="date" format="DD/MM/YYYY" placeholder="Selecione a data" />
          </Form.Item>
        </Col>
      </Row>
      <Row gutter={[16, 0]}>
        <Col xs={24} sm={12} md={8}>
          <Form.Item name="ds_status" label="Status">
            <Select>
              {STATUS_OPCOES.map((o) => (
                <Option key={o.value} value={o.value}>{o.label}</Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item name="ds_tipo_origem" label="Origem">
            <Select placeholder="Origem do dispositivo">
              {ORIGEM_OPCOES.map((o) => (
                <Option key={o.value} value={o.value}>{o.label}</Option>
              ))}
            </Select>
          </Form.Item>
        </Col>
        <Col xs={24} sm={12} md={8}>
          <Form.Item name="id_origem" label="ID da Origem">
            <InputNumber placeholder="ID do exame/triagem/etc." min={1} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="ds_observacoes" label="Observações">
        <TextAreaComp rows={3} placeholder="Observações sobre o dispositivo" />
      </Form.Item>
      <Space style={{ marginTop: 16, width: '100%', justifyContent: 'flex-end' }}>
        <Button onClick={() => form.resetFields()}>Limpar</Button>
        <Button type="primary" htmlType="submit" loading={loading}>
          {dispositivoExistente ? 'Salvar Alterações' : 'Registrar Dispositivo'}
        </Button>
      </Space>
    </Form>
  )
}
