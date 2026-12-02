import { Link } from 'react-router-dom'
import { content } from '../content'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="site-footer" id="politica-de-privacidade">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <span className="brand__name">{content.brand.name}</span>
          <p className="site-footer__tagline">{content.footer.tagline}</p>
        </div>

        <nav className="site-footer__nav" aria-label="Rodapé">
          <ul>
            {content.footer.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="site-footer__contact">
          <span className="site-footer__label">{content.footer.contactLabel}</span>
          <a href={`mailto:${content.footer.contactEmail}`}>{content.footer.contactEmail}</a>
          <Link to={content.footer.login.href} className="site-footer__login">
            {content.footer.login.label}
          </Link>
        </div>
      </div>

      <div className="container site-footer__bottom">
        <p>{content.footer.copyright.replace('{ano}', String(year))}</p>
        <a href="#politica-de-privacidade">{content.footer.privacy}</a>
      </div>
    </footer>
  )
}