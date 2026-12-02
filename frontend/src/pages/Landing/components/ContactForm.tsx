import { useState, type FormEvent } from 'react'
import { content } from '../content'
import { submitLead, type LeadPayload } from '../submitLead'
import Section from './Section'

type Status = 'idle' | 'submitting' | 'success' | 'error'

interface FormState {
  name: string
  email: string
  company: string
  interest: string
  message: string
  consent: boolean
}

const initialState: FormState = {
  name: '',
  email: '',
  company: '',
  interest: content.contact.interestOptions[0],
  message: '',
  consent: false,
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ContactForm() {
  const [form, setForm] = useState<FormState>(initialState)
  const [status, setStatus] = useState<Status>('idle')
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({})

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const validate = (): boolean => {
    const next: Partial<Record<keyof FormState, string>> = {}
    if (!form.name.trim()) next.name = 'Informe seu nome.'
    if (!form.email.trim()) next.email = 'Informe seu e-mail.'
    else if (!emailRe.test(form.email.trim())) next.email = 'E-mail inválido.'
    if (!form.company.trim()) next.company = 'Informe a empresa ou clínica.'
    if (!form.consent) next.consent = 'É necessário aceitar o uso dos dados.'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'submitting') return
    if (!validate()) return

    setStatus('submitting')
    const payload: LeadPayload = {
      name: form.name.trim(),
      email: form.email.trim(),
      company: form.company.trim(),
      interest: form.interest,
      message: form.message.trim() || undefined,
      consent: form.consent,
    }
    try {
      const result = await submitLead(payload)
      setStatus(result.ok ? 'success' : 'error')
      if (result.ok) setForm(initialState)
    } catch {
      setStatus('error')
    }
  }

  return (
    <Section id="contato">
      <div className="contact">
        <div className="contact__intro">
          <h2 className="section__title">{content.contact.title}</h2>
          <p className="section__subtitle">{content.contact.subtitle}</p>
        </div>

        <div className="contact__card">
          {status === 'success' ? (
            <div className="contact__feedback contact__feedback--success" role="status">
              <h3>{content.contact.successTitle}</h3>
              <p>{content.contact.successMessage}</p>
              <button type="button" className="btn btn--ghost" onClick={() => setStatus('idle')}>
                Enviar outro pedido
              </button>
            </div>
          ) : (
            <form className="form" onSubmit={handleSubmit} noValidate>
              <div className="form__row">
                <div className="form__field">
                  <label htmlFor="lead-name">{content.contact.fields.name}</label>
                  <input
                    id="lead-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => update('name', e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? 'err-name' : undefined}
                  />
                  {errors.name && (
                    <span id="err-name" className="form__error">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="form__field">
                  <label htmlFor="lead-email">{content.contact.fields.email}</label>
                  <input
                    id="lead-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => update('email', e.target.value)}
                    aria-invalid={!!errors.email}
                    aria-describedby={errors.email ? 'err-email' : undefined}
                  />
                  {errors.email && (
                    <span id="err-email" className="form__error">
                      {errors.email}
                    </span>
                  )}
                </div>
              </div>

              <div className="form__row">
                <div className="form__field">
                  <label htmlFor="lead-company">{content.contact.fields.company}</label>
                  <input
                    id="lead-company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    value={form.company}
                    onChange={(e) => update('company', e.target.value)}
                    aria-invalid={!!errors.company}
                    aria-describedby={errors.company ? 'err-company' : undefined}
                  />
                  {errors.company && (
                    <span id="err-company" className="form__error">
                      {errors.company}
                    </span>
                  )}
                </div>

                <div className="form__field">
                  <label htmlFor="lead-interest">{content.contact.fields.interest}</label>
                  <select
                    id="lead-interest"
                    name="interest"
                    value={form.interest}
                    onChange={(e) => update('interest', e.target.value)}
                  >
                    {content.contact.interestOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form__field">
                <label htmlFor="lead-message">{content.contact.fields.message}</label>
                <textarea
                  id="lead-message"
                  name="message"
                  rows={3}
                  value={form.message}
                  onChange={(e) => update('message', e.target.value)}
                />
              </div>

              <div className="form__field form__field--consent">
                <label className="form__checkbox">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => update('consent', e.target.checked)}
                    aria-invalid={!!errors.consent}
                    aria-describedby={errors.consent ? 'err-consent' : undefined}
                  />
                  <span>
                    {content.contact.consentLabel}{' '}
                    <a href="#politica-de-privacidade">{content.contact.privacyLink}</a>.
                  </span>
                </label>
                {errors.consent && (
                  <span id="err-consent" className="form__error">
                    {errors.consent}
                  </span>
                )}
              </div>

              {status === 'error' && (
                <div className="contact__feedback contact__feedback--error" role="alert">
                  <strong>{content.contact.errorTitle}</strong> {content.contact.errorMessage}
                </div>
              )}

              <button type="submit" className="btn btn--primary btn--block" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Enviando…' : content.contact.submit}
              </button>
            </form>
          )}
        </div>
      </div>
    </Section>
  )
}