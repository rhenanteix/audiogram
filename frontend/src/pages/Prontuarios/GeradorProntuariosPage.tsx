import { useState } from 'react'
import { App, Button, Card, Col, Row, Typography, Space, Tag } from 'antd'
import { DownloadOutlined, FileTextOutlined } from '@ant-design/icons'
import { gerarModeloProntuario, type TipoProntuario } from '@/api/prontuarioService'
import { PRONTUARIO_CONFIGS } from './prontuarioConfig'

const { Title, Text } = Typography

const DESCRICAO: Record<string, string> = {
  PRONTUARIO_CLINICO: 'Avaliação física e anamnese dirigida do trabalhador.',
  ANAMNESE_AUDIOPEDICA: 'Histórico de saúde auditiva, familiar e exposição a ruído.',
  AVALIACAO_PSICOSSOCIAL: 'Antecedentes, percepções e sintomas cognitivos.',
  PRONTUARIO_MEDICO: 'Triagem, exame físico, patologias e hipótese ocupacional.',
  QUESTIONARIO_MEDICO: 'Questionário de saúde, antecedentes e hábitos de vida.',
  TESTE_ROMBERG: 'Teste de Romberg com alternativas e triagem.',
  PRONTUARIO_CLINICO_COMPLETO: 'Prontuário clínico completo com fatores de risco e anamnese ocupacional.',
  ACUIDADE_VISUAL: 'Atestado de acuidade visual, campo visual e visão noturna.',
}

const ITENS: { tipo: TipoProntuario; titulo: string }[] = [
  ...Object.values(PRONTUARIO_CONFIGS).map((c) => ({ tipo: c.tipo, titulo: c.titulo })),
  { tipo: 'ACUIDADE_VISUAL', titulo: 'Atestado de Acuidade Visual' },
]

function baixarBlob(blob: Blob, nome: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  URL.revokeObjectURL(url)
}

export default function GeradorProntuariosPage() {
  const { notification } = App.useApp()
  const [busy, setBusy] = useState<string | null>(null)

  const baixar = async (tipo: TipoProntuario) => {
    setBusy(tipo)
    try {
      const blob = await gerarModeloProntuario(tipo)
      baixarBlob(blob, `modelo_${tipo.toLowerCase()}.pdf`)
      notification.success({ message: 'Modelo PDF gerado.' })
    } catch {
      notification.error({ message: 'Erro ao gerar o modelo.' })
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <Space style={{ marginBottom: 8 }}>
        <FileTextOutlined style={{ fontSize: 22, color: '#4a59c4' }} />
        <Title level={4} style={{ margin: 0 }}>
          Gerador de Prontuários
        </Title>
      </Space>
      <Text type="secondary">
        Baixe um prontuário em PDF em branco (modelo) para preencher manualmente ou imprimir.
      </Text>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        {ITENS.map((item) => (
          <Col key={item.tipo} xs={24} sm={12} lg={8} xl={6}>
            <Card
              hoverable
              style={{ height: '100%' }}
              styles={{ body: { display: 'flex', flexDirection: 'column', height: '100%' } }}
            >
              <Space align="start" style={{ marginBottom: 8 }}>
                <FileTextOutlined style={{ fontSize: 20, color: '#7aa2ff' }} />
                <Title level={5} style={{ margin: 0 }}>
                  {item.titulo}
                </Title>
              </Space>
              <Text type="secondary" style={{ flex: 1, marginBottom: 12 }}>
                {DESCRICAO[item.tipo] ?? 'Modelo de prontuário em PDF.'}
              </Text>
              <Button
                type="primary"
                icon={<DownloadOutlined />}
                loading={busy === item.tipo}
                onClick={() => baixar(item.tipo)}
                block
              >
                Baixar modelo PDF
              </Button>
            </Card>
          </Col>
        ))}
      </Row>

      <div style={{ marginTop: 16 }}>
        <Tag color="blue">Em breve: mais opções e personalização do gerador.</Tag>
      </div>
    </div>
  )
}