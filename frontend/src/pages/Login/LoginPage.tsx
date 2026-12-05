import { useState } from 'react'
import { Form, Input, Button, Alert } from 'antd'
import { UserOutlined, LockOutlined } from '@ant-design/icons'
import { useNavigate, Link } from 'react-router-dom'
import { motion, AnimatePresence, useReducedMotion } from 'motion/react'
import { useAuth } from '@/contexts'
import { registerUser } from '@/api/authService'
import posthog, { isPostHogConfigured, posthogLogger } from '@/posthog'
import './Login.css'

interface LoginForm {
  username?: string
  password?: string
  confirmPassword?: string
  confirmPassword2?: string
  nm_usuario?: string
  ds_email?: string
  ds_perfil?: string
  nr_conselho?: string
  ds_especialidade?: string
}

type Step = 'LOGIN' | 'REGISTER' | 'CHANGE_PASSWORD'

const brandPoints = [
  'Audiometria digital no navegador',
  'Laudos e histórico do paciente',
  'API e integração com equipamentos',
]

const waveHeights = [14, 26, 18, 34, 22, 40, 26, 16, 30, 20, 36, 24, 14, 28, 18, 32]

const stepMeta: Record<Step, { badge: string; title: string; subtitle: string }> = {
  LOGIN: {
    badge: 'Bem-vindo de volta',
    title: 'Entre na sua conta',
    subtitle: 'Acesse a plataforma de audiometria da sua clínica.',
  },
  REGISTER: {
    badge: 'Comece agora',
    title: 'Crie sua conta',
    subtitle: 'Preencha os dados para começar a usar a plataforma.',
  },
  CHANGE_PASSWORD: {
    badge: 'Segurança',
    title: 'Redefina sua senha',
    subtitle: 'Escolha uma nova senha para continuar.',
  },
}

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { login: doLogin } = useAuth()
  const navigate = useNavigate()
  const reduce = useReducedMotion()

  const [step, setStep] = useState<Step>('LOGIN')
  const [form] = Form.useForm<LoginForm>()

  const handleLoginSubmit = async (values: LoginForm) => {
    setLoading(true)
    setError(null)
    try {
      await doLogin(values.username!, values.password!)
      if (isPostHogConfigured) {
        posthog.capture('user_logged_in')
      }
      posthogLogger.info('authentication completed', { authentication_action: 'login' })
      navigate('/home')
    } catch (err: unknown) {
      let msg = (err as any)?.response?.data?.detail
      if (msg === 'REQUIRE_PASSWORD_CHANGE') {
        setError(null)
        setStep('CHANGE_PASSWORD')
        return
      }
      if (Array.isArray(msg)) {
        msg = msg.map((e: any) => e.msg).join(', ')
      } else if (typeof msg === 'object' && msg !== null) {
        msg = JSON.stringify(msg)
      }
      setError(msg || 'Erro ao realizar login. Verifique suas credenciais.')
    } finally {
      setLoading(false)
    }
  }

  const handleRegisterSubmit = async (values: LoginForm) => {
    setLoading(true)
    setError(null)
    try {
      if (values.password !== values.confirmPassword) {
        setError('As senhas não coincidem.')
        return
      }

      try {
        await registerUser({
          nm_login: values.ds_email!,
          nm_usuario: values.nm_usuario!,
          ds_email: values.ds_email!,
          ds_senha: values.password!,
          ds_perfil: 'OPERADOR',
        })
      } catch (regErr: unknown) {
        let msg = (regErr as any)?.response?.data?.detail
        if (Array.isArray(msg)) {
          msg = msg.map((e: any) => e.msg).join(', ')
        } else if (typeof msg === 'object' && msg !== null) {
          msg = JSON.stringify(msg)
        } else if (typeof (regErr as any)?.response?.data === 'string' && (regErr as any).response.data) {
          msg = (regErr as any).response.data
        } else if (!(regErr as any)?.response) {
          msg = 'Não foi possível conectar ao servidor. Tente novamente em instantes.'
        }
        setError(msg || 'Erro ao cadastrar usuário.')
        return
      }

      await doLogin(values.ds_email!, values.password!)
      if (isPostHogConfigured) {
        posthog.capture('user_registered')
      }
      posthogLogger.info('authentication completed', { authentication_action: 'registration' })
      navigate('/home')
    } catch (err: unknown) {
      let msg = (err as any)?.response?.data?.detail
      if (Array.isArray(msg)) {
        msg = msg.map((e: any) => e.msg).join(', ')
      } else if (typeof msg === 'object' && msg !== null) {
        msg = JSON.stringify(msg)
      } else if (!(err as any)?.response) {
        msg = 'Não foi possível conectar ao servidor. Tente novamente em instantes.'
      }
      setError(msg || 'Erro ao cadastrar usuário.')
    } finally {
      setLoading(false)
    }
  }

  const handleChangePasswordSubmit = async (values: LoginForm) => {
    setLoading(true)
    setError(null)
    try {
      if (values.confirmPassword !== values.confirmPassword2) {
        setError('As senhas não coincidem.')
        return
      }

      const { changePassword } = await import('@/api/authService')

      await changePassword({
        username: form.getFieldValue('username')!,
        current_password: form.getFieldValue('password')!,
        new_password: values.confirmPassword!,
      })

      await doLogin(form.getFieldValue('username')!, values.confirmPassword!)
      if (isPostHogConfigured) {
        posthog.capture('password_changed')
      }
      posthogLogger.info('authentication completed', { authentication_action: 'password_changed' })
      navigate('/home')
    } catch (err: unknown) {
      let msg = (err as any)?.response?.data?.detail
      if (Array.isArray(msg)) {
        msg = msg.map((e: any) => e.msg).join(', ')
      } else if (typeof msg === 'object' && msg !== null) {
        msg = JSON.stringify(msg)
      }
      setError(msg || 'Erro ao redefinir a senha.')
    } finally {
      setLoading(false)
    }
  }

  const goToRegister = () => {
    setStep('REGISTER')
    setError(null)
    form.resetFields()
  }

  const goToLogin = () => {
    setStep('LOGIN')
    setError(null)
    form.resetFields()
  }

  const meta = stepMeta[step]

  const stepTransition = reduce
    ? {}
    : {
      initial: { opacity: 0, x: 24 },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -24 },
      transition: { duration: 0.32, ease: [0.22, 1, 0.36, 1] as const },
    }

  return (
    <div className="login-page">
      <aside className="login-brand">
        <div className="login-brand__grid" aria-hidden="true" />

        <div className="login-brand__top">
          <div className="login-brand__logo">
            <img src="/loguinho-trans.png" alt="" className="login-brand__img" aria-hidden="true" />
          </div>
        </div>

        <div className="login-brand__bottom">
          <motion.h2
            className="login-brand__headline"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            Audiometria digital que se conecta ao seu fluxo.
          </motion.h2>
          <motion.p
            className="login-brand__sub"
            initial={reduce ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          >
            Exames, laudos e resultados integrados em uma única plataforma.
          </motion.p>

          <ul className="login-brand__list">
            {brandPoints.map((point, i) => (
              <motion.li
                key={point}
                initial={reduce ? false : { opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.2 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12l5 5L20 6" />
                </svg>
                {point}
              </motion.li>
            ))}
          </ul>

          <div className="login-brand__wave" aria-hidden="true">
            {waveHeights.map((h, i) => (
              <motion.span
                key={i}
                style={{ height: h }}
                animate={reduce ? undefined : { scaleY: [0.4, 1, 0.4] }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.08,
                }}
              />
            ))}
          </div>
        </div>

        <div className="login-brand__footer">© {new Date().getFullYear()} Audiogram</div>
      </aside>

      <section className="login-form-area">
        <Link to="/" className="login-back">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 18l-6-6 6-6" />
          </svg>
          Voltar para o site
        </Link>

        <div className="login-card">
          <div className="login-card__head">
            <span className="login-card__badge">
              <span
                aria-hidden="true"
                style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', boxShadow: '0 0 0 3px rgba(20,184,166,0.25)' }}
              />
              {meta.badge}
            </span>
            <h1 className="login-card__title">{meta.title}</h1>
            <p className="login-card__subtitle">{meta.subtitle}</p>
          </div>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                key="error"
                initial={reduce ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
              >
                <Alert message={error} type="error" showIcon closable onClose={() => setError(null)} />
              </motion.div>
            )}
          </AnimatePresence>

          <Form<LoginForm>
            form={form}
            name="login_flow"
            onFinish={
              step === 'LOGIN'
                ? handleLoginSubmit
                : step === 'REGISTER'
                  ? handleRegisterSubmit
                  : handleChangePasswordSubmit
            }
            layout="vertical"
            size="large"
            autoComplete="off"
          >
            <AnimatePresence mode="wait">
              {step === 'LOGIN' && (
                <motion.div key="LOGIN" {...stepTransition}>
                  <Form.Item name="username" rules={[{ required: true, message: 'Informe seu login' }]}>
                    <Input prefix={<UserOutlined />} placeholder="Login" aria-label="Login" />
                  </Form.Item>
                  <Form.Item name="password" rules={[{ required: true, message: 'Informe sua senha' }]}>
                    <Input.Password prefix={<LockOutlined />} placeholder="Senha" autoFocus aria-label="Senha" />
                  </Form.Item>
                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button type="primary" htmlType="submit" loading={loading} block>
                      Entrar
                    </Button>
                  </Form.Item>
                  <div className="login-card__switch">
                    Não tem conta? <Button type="link" onClick={goToRegister}>Criar conta</Button>
                  </div>
                </motion.div>
              )}

              {step === 'CHANGE_PASSWORD' && (
                <motion.div key="CHANGE_PASSWORD" {...stepTransition}>
                  <div className="login-step-head">
                    <span>
                      Usuário: <strong>{form.getFieldValue('username')}</strong>
                    </span>
                    <Button type="link" size="small" onClick={goToLogin}>Cancelar</Button>
                  </div>
                  <Form.Item name="password" rules={[{ required: true, message: 'Senha atual' }]}>
                    <Input.Password prefix={<LockOutlined />} placeholder="Senha Atual" />
                  </Form.Item>
                  <Form.Item
                    name="confirmPassword"
                    dependencies={['password']}
                    rules={[
                      { required: true, message: 'Nova senha' },
                      { min: 8, message: 'Mínimo 8 caracteres' },
                    ]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="Nova Senha" autoFocus />
                  </Form.Item>
                  <Form.Item
                    name="confirmPassword2"
                    dependencies={['confirmPassword']}
                    rules={[
                      { required: true, message: 'Confirme a nova senha' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('confirmPassword') === value) {
                            return Promise.resolve()
                          }
                          return Promise.reject(new Error('As senhas não coincidem!'))
                        },
                      }),
                    ]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="Confirmar Nova Senha" />
                  </Form.Item>
                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button type="primary" htmlType="submit" loading={loading} block>
                      Atualizar Senha e Entrar
                    </Button>
                  </Form.Item>
                </motion.div>
              )}

              {step === 'REGISTER' && (
                <motion.div key="REGISTER" {...stepTransition}>
                  <Form.Item name="nm_usuario" rules={[{ required: true, message: 'Informe seu nome' }]}>
                    <Input placeholder="Nome" autoFocus />
                  </Form.Item>
                  <Form.Item
                    name="ds_email"
                    rules={[{ required: true, message: 'E-mail' }, { type: 'email', message: 'E-mail inválido' }]}
                  >
                    <Input placeholder="E-mail" />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: 'Crie uma senha' }, { min: 8, message: 'Mínimo 8 caracteres' }]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="Senha" />
                  </Form.Item>
                  <Form.Item
                    name="confirmPassword"
                    dependencies={['password']}
                    rules={[
                      { required: true, message: 'Confirme a senha' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue('password') === value) {
                            return Promise.resolve()
                          }
                          return Promise.reject(new Error('As senhas não coincidem!'))
                        },
                      }),
                    ]}
                  >
                    <Input.Password prefix={<LockOutlined />} placeholder="Confirmar Senha" />
                  </Form.Item>
                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button type="primary" htmlType="submit" loading={loading} block>
                      Criar Conta e Entrar
                    </Button>
                  </Form.Item>
                  <div className="login-card__switch">
                    Já tem conta? <Button type="link" onClick={goToLogin}>Entrar</Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Form>
        </div>
      </section>
    </div>
  )
}