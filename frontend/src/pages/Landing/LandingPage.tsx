import { useEffect, useState } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import WhyNow from './components/WhyNow'
import HowItWorks from './components/HowItWorks'
import Features from './components/Features'
import OpenSource from './components/OpenSource'
import Pricing from './components/Pricing'
import FAQ from './components/FAQ'
import Footer from './components/Footer'
import ContactForm from './components/ContactForm'
import Section from './components/Section'
import { content, type ContactMode } from './content'
import './Landing.css'

export default function LandingPage() {
  const [contactOpen, setContactOpen] = useState(false)
  const [contactMode, setContactMode] = useState<ContactMode>('trial')

  const openContact = (mode: ContactMode) => {
    setContactMode(mode)
    setContactOpen(true)
  }

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const targets = document.querySelectorAll<HTMLElement>('.section, .hero')
    if (prefersReduced || !('IntersectionObserver' in window)) return

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12 },
    )

    targets.forEach((el) => {
      el.classList.add('reveal')
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="landing">
      <Header onContactClick={openContact} />
      <main>
        <Hero onContactClick={openContact} />
        <WhyNow />
        <HowItWorks />
        <Features />
        <OpenSource />
        <Pricing onContactClick={openContact} />
        <FAQ />
        <Section id="comecar" className="section--lilac final-cta">
          <div className="final-cta__inner">
            <h2 className="section__title">{content.finalCta.title}</h2>
            <p className="section__subtitle">{content.finalCta.subtitle}</p>
            <div className="section__actions">
              <button
                type="button"
                className="btn btn--dark btn--lg"
                onClick={() => openContact('trial')}
              >
                {content.finalCta.primaryCta}
              </button>
              <button
                type="button"
                className="btn btn--light btn--lg"
                onClick={() => openContact('talk')}
              >
                {content.finalCta.secondaryCta}
              </button>
            </div>
          </div>
        </Section>
      </main>
      <ContactForm open={contactOpen} mode={contactMode} onClose={() => setContactOpen(false)} />
      <Footer />
    </div>
  )
}
