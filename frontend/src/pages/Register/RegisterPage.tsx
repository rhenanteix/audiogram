import { useState } from 'react'
import { Form, Input, Button, Alert, App as AntdApp } from 'antd'
import { UserOutlined, LockOutlined, MailOutlined, HomeOutlined } from '@ant-design/icons'
import { useNavigate, Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { useAuth } from '@/contexts'
import { registerOnboarding } from '@/api'
import './Register.css'

interface RegisterForm {
  nm_clinica?: string
  nm_usuario?: string
  ds_email?: string
  ds_senha?: string
}

export default function RegisterPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { login: doLogin, setTenantSlug } = useAuth()
  const navigate = useNavigate()
  const reduce = useReducedMotion()
  const { message } = AntdApp.useApp()

  const handleSubmit = async (values: RegisterForm) => {
    setLoading(true)
    setError(null)
    try {
      const data = await registerOnboarding({
        nm_clinica: values.nm_clinica!,
        nm_usuario: values.nm_usuario!,
        ds_email: values.ds_email!,
        ds_senha: values.ds_senha!,
      })

      setTenantSlug(data.tenant_slug)
      await doLogin(values.ds_email!, values.ds_senha!)

      message.success(`Clínica "${values.nm_clinica}" criada. Bem-vindo(a), ${values.nm_usuario}!`)
      navigate('/home', { replace: true })
    } catch (err: unknown) {
      let msg = (err as any)?.response?.data?.detail
      if (Array.isArray(msg)) {
        msg = msg.map((e: any) => e.msg).join(', ')
      } else if (typeof msg === 'object' && msg !== null) {
        msg = JSON.stringify(msg)
      } else if (!(err as any)?.response) {
        msg = 'Não foi possível conectar ao servidor. Tente novamente em instantes.'
      }
      setError(msg || 'Erro ao criar sua clínica.')
    } finally {
      setLoading(false)
    }
  }

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
  })

  return (
    <div className="register-page">
      <div className="register-page__bg" aria-hidden="true">
        <span className="register-page__blob register-page__blob--1" />
        <span className="register-page__blob register-page__blob--2" />
      </div>

      <Link to="/" className="register-back">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5M11 18l-6-6 6-6" />
        </svg>
        Voltar para o site
      </Link>

      <motion.div className="register-card" {...fade(0.05)}>
        <div className="register-card__head">
          <span className="register-card__badge">
            <span className="register-card__dot" aria-hidden="true" />
            Teste grátis · Sem cartão
          </span>
          <h1 className="register-card__title">Crie sua clínica em 30s</h1>
          <p className="register-card__subtitle">
            Preencha os dados e comece a emitir laudos audiométricos agora mesmo.
          </p>
        </div>

        {error && (
          <Alert message={error} type="error" showIcon closable onClose={() => setError(null)} style={{ marginBottom: 20 }} />
        )}

        <Form<RegisterForm> name="onboarding" onFinish={handleSubmit} layout="vertical" size="large" autoComplete="off">
          <Form.Item name="nm_clinica" rules={[{ required: true, message: 'Informe o nome da clínica' }]}>
            <Input prefix={<HomeOutlined />} placeholder="Nome da Clínica" aria-label="Nome da Clínica" autoFocus />
          </Form.Item>
          <Form.Item name="nm_usuario" rules={[{ required: true, message: 'Informe seu nome' }]}>
            <Input prefix={<UserOutlined />} placeholder="Seu Nome" aria-label="Seu Nome" />
          </Form.Item>
          <Form.Item
            name="ds_email"
            rules={[{ required: true, message: 'Informe seu e-mail' }, { type: 'email', message: 'E-mail inválido' }]}
          >
            <Input prefix={<MailOutlined />} placeholder="E-mail" aria-label="E-mail" />
          </Form.Item>
          <Form.Item
            name="ds_senha"
            rules={[{ required: true, message: 'Crie uma senha' }, { min: 8, message: 'Mínimo 8 caracteres' }]}
          >
            <Input.Password prefix={<LockOutlined />} placeholder="Senha (mín. 8 caracteres)" aria-label="Senha" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 8 }}>
            <Button type="primary" htmlType="submit" loading={loading} block className="register-card__submit">
              Criar Conta Grátis
            </Button>
          </Form.Item>
        </Form>

        <div className="register-card__switch">
          Já tem conta? <Link to="/login">Entrar</Link>
        </div>
      </motion.div>
    </div>
  )
}