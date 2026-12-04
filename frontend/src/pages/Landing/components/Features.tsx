import { content } from '../content'
import Icon, { type IconName } from './Icon'
import Section from './Section'

export default function Features() {
  return (
    <Section id="funcionalidades" className="section--tint">
      <header className="section__head">
        <h2 className="section__title">{content.features.title}</h2>
        <p className="section__subtitle">{content.features.subtitle}</p>
      </header>
      <div className="card-grid card-grid--3">
        {content.features.items.map((item) => (
          <article key={item.title} className="feature">
            <span className="feature__icon">
              <Icon name={item.icon as IconName} size={22} />
            </span>
            <div>
              <h3 className="feature__title">
                {item.title}
                {'badge' in item && item.badge ? (
                  <span className="feature__badge">{item.badge}</span>
                ) : null}
              </h3>
              <p className="feature__text">{item.description}</p>
            </div>
          </article>
        ))}
      </div>
    </Section>
  )
}