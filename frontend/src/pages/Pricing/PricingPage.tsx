import Header from '../Landing/components/Header'
import Pricing from '../Landing/components/Pricing'
import Footer from '../Landing/components/Footer'
import '../Landing/Landing.css'
import './PricingPage.css'

export default function PricingPage() {
  return (
    <div className="landing pricing-page">
      <Header />
      <main>
        <Pricing />
      </main>
      <Footer />
    </div>
  )
}