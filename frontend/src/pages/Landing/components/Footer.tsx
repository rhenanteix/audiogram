import { useState } from 'react'
import { Link } from 'react-router-dom'
import { content } from '../content'
import posthog, { isPostHogConfigured } from '@/posthog'

export default function Footer() {
  const year = new Date().getFullYear()
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(content.footer.contactEmail)
      if (isPostHogConfigured) {
        posthog.capture('contact_email_copied')
      }
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <footer className="site-footer" id="politica-de-privacidade">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <img src="/loguinho-trans.png" alt="" className="site-footer__logo" aria-hidden="true" />
          <p className="site-footer__tagline">{content.footer.tagline}</p>
        </div>

        <nav className="site-footer__nav" aria-label="Rodapé">
          <ul>
            {content.footer.links.map((link) => (
              <li key={link.href}>
                {link.href.startsWith('/') ? (
                  <Link to={link.href}>{link.label}</Link>
                ) : (
                  <a href={link.href}>{link.label}</a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-footer__contact">
          <span className="site-footer__label">{content.footer.contactLabel}</span>
          <a href={`mailto:${content.footer.contactEmail}`} className="site-footer__email">
            {content.footer.contactEmail}
          </a>
          <button type="button" className="site-footer__copy" onClick={copyEmail}>
            {copied ? content.footer.copiedLabel : content.footer.copyLabel}
          </button>
          {/* Login desativado por enquanto.
          <Link to="/login" className="site-footer__login">
            Entrar na plataforma
          </Link>
          */}
        </div>
      </div>

      <div className="container site-footer__bottom">
        <p>{content.footer.copyright.replace('{ano}', String(year))}</p>
        <a href="#politica-de-privacidade">{content.footer.privacy}</a>
      </div>
    </footer>
  )
}