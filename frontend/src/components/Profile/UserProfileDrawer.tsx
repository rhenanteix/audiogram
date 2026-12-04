import { useState } from 'react'
import {
  Drawer,
  Avatar,
  Typography,
  Tag,
  Divider,
  Descriptions,
  Badge,
  Space,
  Button,
  Form,
  Input,
  message,
} from 'antd'
import {
  UserOutlined,
  MailOutlined,
  IdcardOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
} from '@ant-design/icons'
import { User } from '@/types'
import { updateMe } from '@/api'
import { useAuth } from '@/contexts'

const { Title, Text } = Typography

interface UserProfileDrawerProps {
  open: boolean
  onClose: () => void
  usuario: User | null
  tenantName: string | null
}

interface ProfileForm {
  nr_conselho?: string
  ds_especialidade?: string
}

export function UserProfileDrawer({ open, onClose, usuario, tenantName }: UserProfileDrawerProps) {
  const { refreshUser } = useAuth()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form] = Form.useForm<ProfileForm>()

  if (!usuario) return null

  const startEdit = () => {
    form.setFieldsValue({
      nr_conselho: usuario.nr_conselho ?? '',
      ds_especialidade: usuario.ds_especialidade ?? '',
    })
    setEditing(true)
  }

  const cancelEdit = () => {
    setEditing(false)
    form.resetFields()
  }

  const handleSave = async () => {
    try {
      const values = await form.validateFields()
      setSaving(true)
      await updateMe({
        nr_conselho: values.nr_conselho?.trim() || null,
        ds_especialidade: values.ds_especialidade?.trim() || null,
      })
      await refreshUser()
      message.success('Perfil atualizado com sucesso.')
      setEditing(false)
    } catch (err) {
      // validateFields rejeita com o errorInfo; não é uma falha de rede.
      if ((err as { errorFields?: unknown })?.errorFields) return
      message.error('Não foi possível salvar o perfil.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Drawer
      title="Perfil do Profissional"
      placement="right"
      onClose={() => {
        cancelEdit()
        onClose()
      }}
      open={open}
      width={420}
      styles={{ body: { padding: 0 } }}
      extra={
        !editing ? (
          <Button type="primary" icon={<EditOutlined />} onClick={startEdit}>
            Editar perfil
          </Button>
        ) : (
          <Space>
            <Button icon={<CloseOutlined />} onClick={cancelEdit} disabled={saving}>
              Cancelar
            </Button>
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saving}
              onClick={handleSave}
            >
              Salvar
            </Button>
          </Space>
        )
      }
    >
      <div
        style={{
          background: '#f5f7fa',
          padding: '32px 24px',
          textAlign: 'center',
          borderBottom: '1px solid #e5e7eb',
        }}
      >
        <Avatar
          size={80}
          icon={<UserOutlined />}
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            boxShadow: '0 4px 12px rgba(102, 126, 234, 0.4)',
            marginBottom: 16,
          }}
        />
        <Title level={4} style={{ margin: 0, color: '#1f2937' }}>
          {usuario.nm_usuario}
        </Title>
        <Space direction="vertical" size={4} style={{ marginTop: 8 }}>
          <Text
            type="secondary"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <MailOutlined /> {usuario.ds_email || 'Email não cadastrado'}
          </Text>
          <Tag
            color={usuario.ds_perfil === 'ADMIN' ? 'gold' : 'blue'}
            style={{ marginTop: 4, marginInlineEnd: 0 }}
          >
            {usuario.ds_perfil}
          </Tag>
        </Space>
      </div>

      <div style={{ padding: '24px' }}>
        {tenantName && (
          <Divider
            orientation="left"
            style={{ margin: '0 0 16px 0', borderColor: '#e5e7eb', color: '#6b7280' }}
          >
            <IdcardOutlined style={{ marginRight: 6 }} />
            Clínica / Tenant
          </Divider>
        )}
        {tenantName && (
          <Descriptions
            column={1}
            size="small"
            styles={{ label: { width: 120, color: '#6b7280', fontWeight: 500 } }}
          >
            <Descriptions.Item label="Clínica">
              <Text strong>{tenantName}</Text>
            </Descriptions.Item>
          </Descriptions>
        )}

        <Divider
          orientation="left"
          style={{ margin: '24px 0 16px 0', borderColor: '#e5e7eb', color: '#6b7280' }}
        >
          <IdcardOutlined style={{ marginRight: 6 }} />
          Identificação
        </Divider>

        {editing ? (
          <Form form={form} layout="vertical" requiredMark={false}>
            <Form.Item
              label="Conselho (ex.: CREFONO 12345)"
              name="nr_conselho"
              rules={[{ max: 20, message: 'Máximo de 20 caracteres.' }]}
            >
              <Input placeholder="Ex.: CREFONO 12345" maxLength={20} allowClear />
            </Form.Item>
            <Form.Item
              label="Especialidade"
              name="ds_especialidade"
              rules={[{ max: 100, message: 'Máximo de 100 caracteres.' }]}
            >
              <Input placeholder="Ex.: Fonoaudiologia" maxLength={100} allowClear />
            </Form.Item>
          </Form>
        ) : (
          <Descriptions
            column={1}
            size="small"
            styles={{ label: { width: 120, color: '#6b7280', fontWeight: 500 } }}
          >
            <Descriptions.Item label="Login">
              <Text strong>{usuario.nm_login}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="Status">
              <Badge
                status={usuario.fl_ativo === 1 ? 'success' : 'error'}
                text={usuario.fl_ativo === 1 ? 'Ativo' : 'Inativo'}
              />
            </Descriptions.Item>
            <Descriptions.Item label="Conselho">
              {usuario.nr_conselho ? (
                <Text strong>{usuario.nr_conselho}</Text>
              ) : (
                <Text type="secondary">—</Text>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Especialidade">
              {usuario.ds_especialidade ? (
                <Text strong>{usuario.ds_especialidade}</Text>
              ) : (
                <Text type="secondary">—</Text>
              )}
            </Descriptions.Item>
          </Descriptions>
        )}
      </div>
    </Drawer>
  )
}