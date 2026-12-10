import { motion, useReducedMotion } from 'motion/react'
import { content, type ContactMode } from '../content'
import AudiogramMockup from './AudiogramMockup'

const signals = ['Sem cartão de crédito', 'Pronto em 30s', 'Open Source (AGPLv3)']

interface HeroProps {
  onContactClick?: (mode: ContactMode) => void
}

export default function Hero({ onContactClick }: HeroProps) {
  const reduce = useReducedMotion()

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  })

  return (
    <section id="top" className="hero hero--light">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__glow" />
      </div>

      <div className="container hero__inner">
        <div className="hero__content">
          <motion.span className="hero__badge" {...fade(0.04)}>
            <span className="hero__badge-dot" aria-hidden="true" />
            {content.hero.badge}
          </motion.span>

          <motion.h1 className="hero__title" {...fade(0.1)}>
            Seus laudos. Seus pacientes.{' '}
            <span className="hero__title-highlight">Seu servidor.</span>
          </motion.h1>

          <motion.p className="hero__subtitle" {...fade(0.18)}>
            {content.hero.subtitle}
          </motion.p>

          <motion.div className="hero__actions" {...fade(0.26)}>
            <button
              type="button"
              className="btn btn--dark btn--lg"
              onClick={() => onContactClick?.('trial')}
            >
              {content.hero.primaryCta}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
            <a
              href={content.hero.secondaryHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--light btn--lg"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.71.5.09.68-.22.68-.49 0-.24-.01-1.04-.01-1.89-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.64.07-.62.07-.62 1 .07 1.53 1.05 1.53 1.05.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.56-1.14-4.56-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05a9.4 9.4 0 0 1 5 0c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.03 10.03 0 0 0 22 12.23C22 6.58 17.52 2 12 2z" />
              </svg>
              {content.hero.secondaryCta}
            </a>
          </motion.div>

          <motion.ul className="hero__signals" {...fade(0.34)}>
            {signals.map((s) => (
              <li key={s}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 12l5 5L20 6" />
                </svg>
                {s}
              </li>
            ))}
          </motion.ul>
        </div>

        <motion.div
          className="hero__visual"
          initial={reduce ? false : { opacity: 0, scale: 0.96, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero__card">
            <div className="hero__card-head">
              <span className="hero__card-title">Audiograma Tonal</span>
              <span className="hero__card-meta">OD / OE</span>
            </div>
            <AudiogramMockup />
            <div className="rent-vs-own">
              <div className="rent-vs-own__col">
                <strong>{content.hero.rentVsOwn.rentTitle}</strong>
                <ul>
                  {content.hero.rentVsOwn.rentItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rent-vs-own__col rent-vs-own__col--own">
                <strong>{content.hero.rentVsOwn.ownTitle}</strong>
                <ul>
                  {content.hero.rentVsOwn.ownItems.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <motion.div
            className="hero__pdf-card"
            animate={reduce ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="hero__pdf-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 3h9l4 4v14H6z" />
                <path d="M14 3v5h5M9 13h6M9 17h4" />
              </svg>
            </span>
            <span className="hero__pdf-text">
              <strong>Laudo PDF Gerado</strong>
              <small>Sua Logo Aqui</small>
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
