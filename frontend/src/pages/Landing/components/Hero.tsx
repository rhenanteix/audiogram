import { motion, useReducedMotion } from 'motion/react'
import { content } from '../content'
import AudiogramMockup from './AudiogramMockup'

const signals = ['Sem compromisso', 'Demonstração guiada', 'Integração via API']

export default function Hero() {
  const reduce = useReducedMotion()

  const fade = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  })

  return (
    <section id="top" className="hero">
      <div className="hero__bg" aria-hidden="true">
        <span className="hero__blob hero__blob--1" />
        <span className="hero__blob hero__blob--2" />
        <span className="hero__grid" />
      </div>

      <div className="container hero__inner">
        <div className="hero__content">
          <motion.span className="hero__badge" {...fade(0)}>
            <span className="hero__badge-dot" />
            {content.hero.badge}
          </motion.span>

          <motion.h1 className="hero__title" {...fade(0.08)}>
            {content.hero.headline}
          </motion.h1>

          <motion.p className="hero__subtitle" {...fade(0.16)}>
            {content.hero.subtitle}
          </motion.p>

          <motion.div className="hero__actions" {...fade(0.24)}>
            <a href="#contato" className="btn btn--primary btn--lg">
              {content.hero.primaryCta}
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <a href="#contato" className="btn btn--ghost btn--lg">
              {content.hero.secondaryCta}
            </a>
          </motion.div>

          <motion.ul className="hero__signals" {...fade(0.32)}>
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
          initial={reduce ? false : { opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="hero__card">
            <AudiogramMockup />
          </div>

          <motion.span
            className="hero__chip hero__chip--report"
            animate={reduce ? undefined : { y: [0, -10, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <span className="hero__chip-icon hero__chip-icon--primary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M6 3h9l4 4v14H6z" />
                <path d="M14 3v5h5M9 13h6M9 17h4" />
              </svg>
            </span>
            Laudo gerado
          </motion.span>

          <motion.span
            className="hero__chip hero__chip--api"
            animate={reduce ? undefined : { y: [0, 10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          >
            <span className="hero__chip-icon hero__chip-icon--accent">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M8 6 3 12l5 6M16 6l5 6-5 6" />
              </svg>
            </span>
            API integrada
          </motion.span>
        </motion.div>
      </div>
    </section>
  )
}