import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { content, type ContactMode } from '../content'
import Icon, { type IconName } from './Icon'

interface HeaderProps {
  onContactClick?: (mode: ContactMode) => void
}

export default function Header({ onContactClick }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const navRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenMenu(null)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClickOutside)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClickOutside)
    }
  }, [])

  return (
    <header className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}>
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label={`${content.brand.name} — início`}>
          <img src="/loguinho-trans.png" alt="" className="brand__logo" aria-hidden="true" />
          <span className="brand__name">{content.brand.name}</span>
        </Link>

        <nav className="site-nav" aria-label="Navegação principal" ref={navRef}>
          <ul className={`site-nav__list ${mobileOpen ? 'site-nav__list--open' : ''}`}>
            {content.nav.menus.map((menu) => (
              <li
                key={menu.key}
                className="nav-dropdown"
                onMouseEnter={() => setOpenMenu(menu.key)}
                onMouseLeave={() => setOpenMenu(null)}
              >
                <button
                  type="button"
                  className="nav-dropdown__button"
                  aria-expanded={openMenu === menu.key}
                  aria-haspopup="true"
                  onClick={() => setOpenMenu(openMenu === menu.key ? null : menu.key)}
                >
                  {menu.label}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="nav-dropdown__chevron">
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
                <div
                  className={`nav-dropdown__panel nav-dropdown__panel--cols-${menu.columns.length} ${openMenu === menu.key ? 'nav-dropdown__panel--open' : ''}`}
                  role="menu"
                >
                  {menu.columns.map((col) => (
                    <div key={col.heading} className="nav-dropdown__column">
                      <span className="nav-dropdown__heading">{col.heading}</span>
                      {col.items.map((item) => (
                        <a
                          key={item.title}
                          href="#planos"
                          className="dd-item"
                          onClick={(e) => {
                            e.preventDefault()
                            setOpenMenu(null)
                            setMobileOpen(false)
                            document.getElementById('planos')?.scrollIntoView({ behavior: 'smooth' })
                          }}
                        >
                          <span className="dd-icon">
                            <Icon name={item.icon as IconName} size={21} />
                          </span>
                          <span className="dd-text">
                            <span className="dd-title">{item.title}</span>
                            <span className="dd-desc">{item.description}</span>
                          </span>
                        </a>
                      ))}
                    </div>
                  ))}
                </div>
              </li>
            ))}
            {content.nav.links.map((link) =>
              link.href.startsWith('/') ? (
                <li key={link.href}>
                  <Link reloadDocument={link.href.startsWith('/docs')} to={link.href} onClick={() => setMobileOpen(false)}>
                    {link.label}
                  </Link>
                </li>
              ) : (
                <li key={link.href}>
                  <a href={link.href} onClick={() => setMobileOpen(false)}>
                    {link.label}
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="site-header__actions">
          {onContactClick && (
            <>
              <button
                type="button"
                className="btn btn--light btn--sm"
                onClick={() => onContactClick('trial')}
              >
                Testar grátis
              </button>
              <button
                type="button"
                className="btn btn--dark btn--sm"
                onClick={() => onContactClick('talk')}
              >
                Falar com nosso time
              </button>
            </>
          )}
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            onClick={() => setMobileOpen((v) => !v)}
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
