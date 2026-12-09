import { Form, Input, Select, Button, Space, Divider, Row, Col } from 'antd'
import { useMemo } from 'react'
import type { TriagemCreate, TriagemUpdate, TriagemCorrecao, TriagemResponse, TipoTriagem, StatusTriagem } from '@/types/triagem'

const { Option } = Select
const { TextArea: TextAreaComp } = Input

const TIPO_TRIAGEM_OPCOES: { value: TipoTriagem; label: string }[] = [
  { value: 'EMISSOES_OTOACUSTICAS', label: 'Emissões Otoacústicas (EOAE/DPOAE)' },
  { value: 'REFLEXO_COCLEO_PALPEBRAL', label: 'Reflexo Cócleo-Palpebral' },
  { value: 'COMPORTAMENTO_AUDITIVO_INFANTIL', label: 'Comportamento Auditivo Infantil (BOA/VOA)' },
  { value: 'REPETICAO_PALAVRAS', label: 'Repetição de Palavras / Logoaudiometria' },
  { value: 'TRIAGEM_CLINICA_MANUAL', label: 'Triagem Clínica Manual' },
  { value: 'OUTRO', label: 'Outro' },
]

const STATUS_TRIAGEM_OPCOES: { value: StatusTriagem; label: string }[] = [
  { value: 'RASCUNHO', label: 'Rascunho' },
  { value: 'FINALIZADA', label: 'Finalizada' },
  { value: 'CORRIGIDA', label: 'Corrigida' },
  { value: 'ARQUIVADA', label: 'Arquivada' },
]

interface TriagemFormProps {
  initialValues?: Partial<TriagemCreate | TriagemUpdate | TriagemCorrecao>
  onFinish: (values: TriagemCreate | TriagemUpdate | TriagemCorrecao) => Promise<void>
  loading?: boolean
  isCorrecao?: boolean
  existingTriagem?: TriagemResponse
}

export default function TriagemForm({
  initialValues = {},
  onFinish,
  loading = false,
  isCorrecao = false,
  existingTriagem,
}: TriagemFormProps) {
  const [form] = Form.useForm()

  const defaultValues = useMemo(() => ({
    ds_tipo: 'EMISSOES_OTOACUSTICAS' as TipoTriagem,
    ds_motivo: '',
    ds_procedimento: '',
    id_equipamento: undefined,
    ds_resultado: '',
    ds_resultado_global: '',
    ds_observacoes: '',
    id_exame_relacionado: undefined,
    id_encaminhamento_gerado: undefined,
    ds_status: 'RASCUNHO' as StatusTriagem,
    ...(isCorrecao && { ds_motivo_correcao: '' }),
    ...initialValues,
  }), [initialValues, isCorrecao])

  if (existingTriagem && !form.getFieldsValue(true).ds_tipo) {
    form.setFieldsValue({
      ds_tipo: existingTriagem.ds_tipo,
      ds_motivo: existingTriagem.ds_motivo || '',
      ds_procedimento: existingTriagem.ds_procedimento || '',
      id_equipamento: existingTriagem.id_equipamento,
      ds_resultado: existingTriagem.ds_resultado || '',
      ds_resultado_global: existingTriagem.ds_resultado_global || '',
      ds_observacoes: existingTriagem.ds_observacoes || '',
      id_exame_relacionado: existingTriagem.id_exame_relacionado,
      id_encaminhamento_gerado: existingTriagem.id_encaminhamento_gerado,
      ds_status: existingTriagem.ds_status,
      ...(isCorrecao && { ds_motivo_correcao: '' }),
    })
  }

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={defaultValues}
      autoComplete="off"
    >
      <Form.Item name="ds_tipo" label="Tipo de Triagem *" rules={[{ required: true, message: 'Selecione o tipo de triagem' }]}>
        <Select placeholder="Selecione o tipo" style={{ width: '100%' }}>
          {TIPO_TRIAGEM_OPCOES.map((opt) => (
            <Option key={opt.value} value={opt.value}>{opt.label}</Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item name="ds_motivo" label="Motivo / Contexto" rules={[{ max: 500, message: 'Máximo 500 caracteres' }]}>
        <TextAreaComp rows={2} placeholder="Ex: Triagem neonatal, acompanhamento de risco, queixa auditiva..." showCount />
      </Form.Item>

      <Form.Item name="ds_procedimento" label="Procedimento / Método" rules={[{ max: 200, message: 'Máximo 200 caracteres' }]}>
        <Input placeholder="Ex: DPOAE, TEOAE, BOA, VOA, Logoaudiometria..." showCount />
      </Form.Item>

      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="id_equipamento" label="Equipamento (ID)">
            <Input type="number" placeholder="ID do equipamento" style={{ width: '100%' }} min={1} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="ds_resultado_global" label="Resultado Global" rules={[{ max: 100, message: 'Máximo 100 caracteres' }]}>
            <Select placeholder="Selecione o resultado global" style={{ width: '100%' }} allowClear>
              <Option value="PASSOU">Passou</Option>
              <Option value="FALHOU">Falhou</Option>
              <Option value="ENCAMINHAR">Encaminhar para avaliação completa</Option>
              <Option value="REPETIR">Repetir triagem</Option>
              <Option value="INCONCLUSIVO">Inconclusivo</Option>
              <Option value="OUTRO">Outro</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>

      <Divider>Resultados Detalhados</Divider>
      <Form.Item name="ds_resultado" label="Resultados Registrados" rules={[{ max: 2000, message: 'Máximo 2000 caracteres' }]}>
        <TextAreaComp rows={4} placeholder="Registre aqui os resultados detalhados da triagem (valores, frequências, observações técnicas)..." showCount />
      </Form.Item>

      <Divider>Referências Opcionais</Divider>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="id_exame_relacionado" label="Exame Relacionado (ID)">
            <Input type="number" placeholder="ID do exame de audiometria relacionado" style={{ width: '100%' }} min={1} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="id_encaminhamento_gerado" label="Encaminhamento Gerado (ID)">
            <Input type="number" placeholder="ID do encaminhamento gerado a partir desta triagem" style={{ width: '100%' }} min={1} />
          </Form.Item>
        </Col>
      </Row>

      <Divider>Observações</Divider>
      <Form.Item name="ds_observacoes" label="Observações Adicionais">
        <TextAreaComp rows={3} placeholder="Observações clínicas, condições do paciente, limitações..." showCount />
      </Form.Item>

      {!isCorrecao && (
        <Form.Item name="ds_status" label="Status" rules={[{ required: true, message: 'Selecione o status' }]}>
          <Select style={{ width: '100%' }}>
            {STATUS_TRIAGEM_OPCOES.map((opt) => (
              <Option key={opt.value} value={opt.value}>{opt.label}</Option>
            ))}
          </Select>
        </Form.Item>
      )}

      {isCorrecao && (
        <Form.Item name="ds_motivo_correcao" label="Motivo da Correção *" rules={[{ required: true, message: 'Informe o motivo da correção' }, { max: 1000, message: 'Máximo 1000 caracteres' }]}>
          <TextAreaComp rows={3} placeholder="Descreva o motivo da correção desta triagem (erro de digitação, nova avaliação, alteração de diagnóstico...)" showCount />
        </Form.Item>
      )}

      <Divider />
      <Space>
        <Button type="primary" htmlType="submit" loading={loading}>
          {isCorrecao ? 'Criar Correção' : existingTriagem ? 'Salvar Alterações' : 'Registrar Triagem'}
        </Button>
        <Button htmlType="button" onClick={() => form.resetFields()}>
          Limpar
        </Button>
      </Space>
    </Form>
  )
}