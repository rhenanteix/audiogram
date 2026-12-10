import { useState } from 'react'
import Header from '../Landing/components/Header'
import Pricing from '../Landing/components/Pricing'
import Footer from '../Landing/components/Footer'
import ContactForm from '../Landing/components/ContactForm'
import type { ContactMode } from '../Landing/content'
import '../Landing/Landing.css'
import './PricingPage.css'

export default function PricingPage() {
  const [contactOpen, setContactOpen] = useState(false)
  const [contactMode, setContactMode] = useState<ContactMode>('trial')

  const openContact = (mode: ContactMode) => {
    setContactMode(mode)
    setContactOpen(true)
  }

  return (
    <div className="landing pricing-page">
      <Header onContactClick={openContact} />
      <main>
        <Pricing onContactClick={openContact} />
      </main>
      <ContactForm open={contactOpen} mode={contactMode} onClose={() => setContactOpen(false)} />
      <Footer />
    </div>
  )
}
