import { useEffect, useState } from 'react'
import { Form, Input, Button, Typography, App, Select, Card, Alert } from 'antd'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  criarASO,
  buscarUltimoASO,
  TIPO_ASO_LABEL,
  RESULTADO_ASO_LABEL,
  type ASOCreate,
  type TipoASO,
  type ResultadoASO,
  type UltimoASO,
} from '@/api/asoService'
import { listarTrabalhadores, type Trabalhador } from '@/api/trabalhadorService'
import { buscarExamesGerencial, type ExameGerencialItem } from '@/api/exameService'

const { Title, Text } = Typography

function formatarData(iso?: string | null) {
  if (!iso) return '—'
  const [y, m, d] = iso.slice(0, 10).split('-')
  return `${d}/${m}/${y}`
}

export default function AsoFormPage() {
  const { message } = App.useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const exameParam = params.get('exame')
  const [trabalhadores, setTrabalhadores] = useState<Trabalhador[]>([])
  const [exames, setExames] = useState<ExameGerencialItem[]>([])
  const [ultimo, setUltimo] = useState<UltimoASO | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [form] = Form.useForm<ASOCreate>()

  useEffect(() => {
    listarTrabalhadores().then(setTrabalhadores).catch(() => undefined)
    buscarExamesGerencial({ limit: 100 })
      .then((res) => setExames(res.items))
      .catch(() => undefined)
    if (exameParam) {
      form.setFieldsValue({ ds_exames_ids: [Number(exameParam)] })
    }
  }, [])

  const aoEscolherTrabalhador = async (idTrabalhador: number) => {
    try {
      const data = await buscarUltimoASO(idTrabalhador)
      setUltimo(data)
    } catch {
      setUltimo(null)
    }
  }

  const salvar = async (values: ASOCreate) => {
    setSalvando(true)
    try {
      const aso = await criarASO({
        ...values,
        dt_aso: values.dt_aso || undefined,
      })
      message.success(
        `ASO criado (validade ${formatarData(aso.dt_validade)}).`,
      )
      navigate('/asos')
    } catch (err: unknown) {
      const detalhe = (err as { response?: { data?: { detail?: unknown } } })?.response?.data?.detail
      message.error(typeof detalhe === 'string' ? detalhe : 'Erro ao criar ASO.')
    } finally {
      setSalvando(false)
    }
  }

  return (
    <div style={{ padding: 24, maxWidth: 720 }}>
      <Title level={3}>Novo ASO</Title>
      <Text type="secondary">
        A validade (próximo periódico) é calculada pelo sistema pela regra da
        NR-7. Os prazos-padrão devem ser validados por um médico do trabalho
        antes de uso em produção.
      </Text>
      {exameParam && (
        <Alert
          style={{ marginTop: 12 }}
          type="info"
          message={`ASO vinculado ao exame #${exameParam}. Confira o trabalhador abaixo.`}
        />
      )}
      <Form<ASOCreate>
        form={form}
        layout="vertical"
        onFinish={salvar}
        style={{ marginTop: 16 }}
        initialValues={{ ds_tipo: 'ADMISSIONAL' as TipoASO }}
      >
        <Form.Item
          name="id_trabalhador"
          label="Trabalhador"
          rules={[{ required: true, message: 'Escolha o trabalhador.' }]}
        >
          <Select
            showSearch
            placeholder="Buscar trabalhador"
            optionFilterProp="label"
            onChange={aoEscolherTrabalhador}
            options={trabalhadores.map((t) => ({
              value: t.id_trabalhador,
              label: `${t.nm_trabalhador} — ${t.ds_cpf}`,
            }))}
          />
        </Form.Item>
        {ultimo?.aso && (
          <Card size="small" style={{ marginBottom: 16 }} title="Último ASO finalizado">
            <p>
              <strong>Tipo:</strong> {TIPO_ASO_LABEL[ultimo.aso.ds_tipo]} ·{' '}
              <strong>Resultado:</strong>{' '}
              {ultimo.aso.ds_resultado
                ? RESULTADO_ASO_LABEL[ultimo.aso.ds_resultado]
                : '—'}
            </p>
            <p>
              <strong>Data:</strong> {formatarData(ultimo.aso.dt_aso)} ·{' '}
              <strong>Validade:</strong> {formatarData(ultimo.aso.dt_validade)}
            </p>
            {ultimo.exames.length > 0 && (
              <p>
                <strong>Exames vinculados:</strong>{' '}
                {ultimo.exames.map((e) => `#${e.id_exame} (${e.ds_tipo})`).join(', ')}
              </p>
            )}
          </Card>
        )}
        <Form.Item
          name="ds_tipo"
          label="Tipo de ASO"
          rules={[{ required: true }]}
        >
          <Select
            options={(Object.keys(TIPO_ASO_LABEL) as TipoASO[]).map((k) => ({
              value: k,
              label: TIPO_ASO_LABEL[k],
            }))}
          />
        </Form.Item>
        <Form.Item name="ds_resultado" label="Resultado">
          <Select
            allowClear
            placeholder="Informe ao finalizar (obrigatório para finalizar)"
            options={(Object.keys(RESULTADO_ASO_LABEL) as ResultadoASO[]).map(
              (k) => ({ value: k, label: RESULTADO_ASO_LABEL[k] }),
            )}
          />
        </Form.Item>
        <Form.Item name="dt_aso" label="Data do ASO">
          <Input type="date" />
        </Form.Item>
        <Form.Item name="ds_riscos" label="Riscos ocupacionais">
          <Input.TextArea rows={2} placeholder="Ex.: ruído contínuo, poeira..." />
        </Form.Item>
        <Form.Item name="ds_restricoes" label="Restrições">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item name="ds_exames_ids" label="Exames vinculados">
          <Select
            mode="multiple"
            allowClear
            placeholder="Selecione exames já realizados"
            options={exames.map((e) => ({
              value: e.id_exame,
              label: `#${e.id_exame} — ${e.nm_paciente || 'sem nome'} (${e.ds_tipo})`,
            }))}
          />
        </Form.Item>
        <Form.Item name="ds_observacoes" label="Observações">
          <Input.TextArea rows={2} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={salvando} block>
            Criar ASO (rascunho)
          </Button>
        </Form.Item>
      </Form>
    </div>
  )
}
