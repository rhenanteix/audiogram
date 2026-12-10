import { content } from '../content'
import Icon, { type IconName } from './Icon'
import Section from './Section'

export default function WhyNow() {
  return (
    <Section id="por-que-agora" className="section--lilac">
      <header className="section__head">
        <span className="section__badge">{content.whyNow.badge}</span>
        <h2 className="section__title">{content.whyNow.title}</h2>
        <p className="section__subtitle">{content.whyNow.subtitle}</p>
      </header>
      <div className="card-grid card-grid--3">
        {content.whyNow.pillars.map((pillar) => (
          <article key={pillar.title} className="card pillar-card">
            <span className="card__icon">
              <Icon name={pillar.icon as IconName} size={26} />
            </span>
            <h3 className="card__title">{pillar.title}</h3>
            <p className="card__text">{pillar.text}</p>
            <p className="pillar-card__stat">
              <strong>{pillar.stat}</strong>
              <span>{pillar.statLabel}</span>
            </p>
          </article>
        ))}
      </div>
    </Section>
  )
}
