import { content } from '../content'
import Section from './Section'

export default function FAQ() {
  return (
    <Section id="faq" className="section--tint">
      <header className="section__head">
        <h2 className="section__title">{content.faq.title}</h2>
      </header>
      <div className="faq">
        {content.faq.items.map((item) => (
          <details key={item.question} className="faq__item">
            <summary className="faq__question">
              {item.question}
              <span className="faq__chevron" aria-hidden="true" />
            </summary>
            <p className="faq__answer">{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  )
}