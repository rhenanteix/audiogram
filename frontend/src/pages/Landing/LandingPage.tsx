import { useEffect } from 'react'
import Header from './components/Header'
import Hero from './components/Hero'
import UseCases from './components/UseCases'
import HowItWorks from './components/HowItWorks'
import Features from './components/Features'
import Developers from './components/Developers'
import FAQ from './components/FAQ'
import ContactForm from './components/ContactForm'
import Footer from './components/Footer'
import './Landing.css'

export default function LandingPage() {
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
      <Header />
      <main>
        <Hero />
        <UseCases />
        <HowItWorks />
        <Features />
        <Developers />
        <FAQ />
        <ContactForm />
      </main>
      <Footer />
    </div>
  )
}