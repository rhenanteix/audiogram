import { content } from '../content'
import Section from './Section'

export default function HowItWorks() {
  return (
    <Section id="como-funciona">
      <header className="section__head">
        <h2 className="section__title">{content.howItWorks.title}</h2>
        <p className="section__subtitle">{content.howItWorks.subtitle}</p>
      </header>
      <ol className="steps">
        {content.howItWorks.steps.map((step) => (
          <li key={step.number} className="step">
            <span className="step__number">{step.number}</span>
            <h3 className="step__title">{step.title}</h3>
            <p className="step__text">{step.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  )
}