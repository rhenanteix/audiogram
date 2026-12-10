import { useEffect, useState } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import HowItWorks from './components/HowItWorks'
import Features from './components/Features'
import OpenSource from './components/OpenSource'
import FAQ from './components/FAQ'
import Footer from './components/Footer'
import ContactForm from './components/ContactForm'
import './Landing.css'

export default function LandingPage() {
  const [contactModalOpen, setContactModalOpen] = useState(false)

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const targets = document.querySelectorAll<HTMLElement>('.section')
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
      <Header onContactClick={() => setContactModalOpen(true)} />
      <main>
        <Hero onContactClick={() => setContactModalOpen(true)} />
        <HowItWorks />
        <Features />
        <OpenSource />
        <FAQ />
      </main>
      <ContactForm open={contactModalOpen} onClose={() => setContactModalOpen(false)} />
      <Footer />
    </div>
  )
}