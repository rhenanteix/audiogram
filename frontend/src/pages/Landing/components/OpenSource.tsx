import { content } from '../content'
import Icon, { type IconName } from './Icon'
import Section from './Section'

export default function OpenSource() {
  const { openSource, links } = content
  return (
    <Section id={openSource.id} className="section--navy">
      <header className="section__head section__head--center">
        <span className="section__badge">{openSource.badge}</span>
        <h2 className="section__title">{openSource.title}</h2>
        <p className="section__subtitle">{openSource.text}</p>
      </header>

      <div className="card-grid card-grid--2">
        {openSource.cards.map((card) => (
          <article key={card.title} className="card card--glass">
            <span className="card__icon">
              <Icon name={card.icon as IconName} size={26} />
            </span>
            <h3 className="card__title">{card.title}</h3>
            <p className="card__text">{card.text}</p>
          </article>
        ))}
      </div>

      <div className="section__actions">
        <a href={links.repo} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg">
          <Icon name="code" size={18} />
          {openSource.primaryCta}
        </a>
      </div>
    </Section>
  )
}