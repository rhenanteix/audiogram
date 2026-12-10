import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { content } from '../content'

interface HeaderProps {
  onContactClick?: () => void
}

export default function Header({ onContactClick }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label={`${content.brand.name} — início`}>
          <img src="/loguinho-trans.png" alt="" className="brand__logo" aria-hidden="true" />
          <span className="brand__name">{content.brand.name}</span>
        </Link>

        <nav className="site-nav" aria-label="Navegação principal">
          <ul className={`site-nav__list ${open ? 'site-nav__list--open' : ''}`}>
            {content.nav.links.map((link) =>
              link.href.startsWith('/') ? (
                <li key={link.href}>
                  <Link to={link.href} onClick={() => setOpen(false)}>
                    {link.label}
                  </Link>
                </li>
              ) : (
                <li key={link.href}>
                  <a
                    href={`#${link.href.replace('#', '')}`}
                    onClick={() => setOpen(false)}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      window.location.href = link.href
                    }}
                  >
                    {link.label}
                  </a>
                </li>
              ),
            )}
            {onContactClick && (
              <li key="contato">
                <button
                  type="button"
                  onClick={() => { setOpen(false); onContactClick() }}
                  className="nav-contact-btn"
                >
                  Fale Conosco
                </button>
              </li>
            )}
          </ul>
        </nav>

        <div className="site-header__actions">
          {onContactClick && (
            <button
              type="button"
              className="btn btn--primary btn--sm"
              onClick={onContactClick}
            >
              Fale Conosco
            </button>
          )}
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </header>
  )
}