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
                <Link reloadDocument={link.href.startsWith('/docs')} to={link.href.startsWith('/') ? link.href : `/${link.href}`}>
                  {link.label}
                </Link>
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
          <a
            href={content.links.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="site-footer__github"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.71.5.09.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.03 10.03 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
            </svg>
            Código no GitHub
          </a>
          {/* Login desativado por enquanto.
          <Link to="/login" className="site-footer__login">
            Entrar na plataforma
          </Link>
          */}
        </div>
      </div>

      <div className="container site-footer__bottom">
        <p>{content.footer.copyright.replace('{ano}', String(year))}</p>
        <Link to="/#politica-de-privacidade">{content.footer.privacy}</Link>
      </div>
    </footer>
  )
}