import { useEffect, useState } from 'react'
import { Result, Button, Spin } from 'antd'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { verifyEmail } from '@/api'
import './VerifyEmail.css'

type State = 'loading' | 'success' | 'error'

export default function VerifyEmailPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [state, setState] = useState<State>('loading')

  useEffect(() => {
    const token = params.get('token')
    if (!token) {
      setState('error')
      return
    }
    verifyEmail(token)
      .then(() => setState('success'))
      .catch(() => setState('error'))
  }, [params])

  return (
    <div className="verify-page">
      <div className="verify-card">
        {state === 'loading' && (
          <div className="verify-card__state">
            <Spin size="large" />
            <p>Verificando seu e-mail…</p>
          </div>
        )}

        {state === 'success' && (
          <Result
            status="success"
            title="E-mail verificado"
            subTitle="Sua conta está ativa. Bem-vindo(a) ao Audiogram."
            extra={
              <Button type="primary" onClick={() => navigate('/login')}>
                Ir para o login
              </Button>
            }
          />
        )}

        {state === 'error' && (
          <Result
            status="warning"
            title="Link inválido ou expirado"
            subTitle="Não foi possível verificar seu e-mail. Solicite um novo link ou entre em contato."
            extra={
              <Link to="/login">
                <Button type="primary">Voltar ao login</Button>
              </Link>
            }
          />
        )}
      </div>
    </div>
  )
}