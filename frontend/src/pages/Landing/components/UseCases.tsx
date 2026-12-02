import { content } from '../content'
import Icon, { type IconName } from './Icon'
import Section from './Section'

export default function UseCases() {
  return (
    <Section id="produto" className="section--tint">
      <header className="section__head">
        <h2 className="section__title">{content.useCases.title}</h2>
        <p className="section__subtitle">{content.useCases.subtitle}</p>
      </header>
      <div className="card-grid card-grid--3">
        {content.useCases.cards.map((card) => (
          <article key={card.title} className="card">
            <span className="card__icon">
              <Icon name={card.icon as IconName} size={26} />
            </span>
            <h3 className="card__title">{card.title}</h3>
            <p className="card__text">{card.description}</p>
            <p className="card__benefit">
              <Icon name="check" size={16} />
              {card.benefit}
            </p>
          </article>
        ))}
      </div>
    </Section>
  )
}