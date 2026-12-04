import { Card, Tag, Timeline, Typography, Button, Space } from 'antd'
import { GiftOutlined, GithubOutlined, CheckCircleTwoTone } from '@ant-design/icons'
import { novidadesContent } from './content'
import './Novidades.css'

const { Title, Text, Paragraph } = Typography

function formatDate(iso: string): string {
  const date = new Date(iso + 'T00:00:00')
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
}

export default function NovidadesPage() {
  const { badge, titulo, subtitulo, releasesUrl, releases } = novidadesContent

  return (
    <div className="novidades">
      <header className="novidades__head">
        <span className="novidades__badge">
          <GiftOutlined /> {badge}
        </span>
        <Title level={2} className="novidades__title">
          {titulo}
        </Title>
        <Text type="secondary" className="novidades__subtitle">
          {subtitulo}
        </Text>
      </header>

      <Timeline
        className="novidades__timeline"
        items={releases.map((release) => ({
          dot: <CheckCircleTwoTone twoToneColor="#5b6ee6" />,
          children: (
            <Card className="novidades__card" bordered={false}>
              <div className="novidades__card-head">
                <Space wrap size={8}>
                  <Tag color="blue">{release.versao}</Tag>
                  <Text type="secondary" className="novidades__date">
                    {formatDate(release.data)}
                  </Text>
                </Space>
                <Title level={4} className="novidades__card-title">
                  {release.titulo}
                </Title>
              </div>

              <ul className="novidades__list">
                {release.itens.map((item) => (
                  <li key={item.titulo} className="novidades__item">
                    <span className="novidades__item-title">{item.titulo}</span>
                    <Paragraph className="novidades__item-desc">{item.descricao}</Paragraph>
                  </li>
                ))}
              </ul>
            </Card>
          ),
        }))}
      />

      <div className="novidades__footer">
        <Button type="primary" icon={<GithubOutlined />} href={releasesUrl} target="_blank">
          Ver todas as entregas no GitHub
        </Button>
      </div>
    </div>
  )
}