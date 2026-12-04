import { Link } from 'react-router-dom'
import { content } from '../content'
import Icon, { type IconName } from './Icon'
import Section from './Section'

export default function Pricing() {
  const { pricing } = content

  return (
    <Section id={pricing.id} className="section--navy">
      <header className="section__head section__head--center">
        <span className="section__badge">{pricing.badge}</span>
        <h2 className="section__title">{pricing.title}</h2>
        {pricing.subtitle && <p className="section__subtitle">{pricing.subtitle}</p>}
      </header>

      <div className="pricing-grid pricing-grid--3">
        {pricing.plans.map((plan) => {
          const isInternal = plan.ctaHref.startsWith('/')
          const ctaClass =
            plan.ctaStyle === 'blue'
              ? 'btn--blue'
              : plan.ctaStyle === 'gradient'
                ? 'btn--primary'
                : 'btn--ghost'
          const highlight = 'highlight' in plan && plan.highlight
          return (
            <article
              key={plan.key}
              className={`plan ${'featured' in plan && plan.featured ? 'plan--featured' : ''} ${highlight ? 'plan--highlight' : ''}`}
            >
              <div className="plan__head">
                <div>
                  <span className="plan__tag">{plan.tag}</span>
                  <h3 className="plan__name">{plan.name}</h3>
                </div>
                <span className="plan__badge">{plan.badge}</span>
              </div>

              <p className="plan__price">{plan.price}</p>
              <p className="plan__desc">{plan.description}</p>

              <div className="plan__actions">
                {isInternal ? (
                  <Link to={plan.ctaHref} className={`btn btn--block ${ctaClass}`}>
                    {plan.cta}
                  </Link>
                ) : (
                  <a
                    href={plan.ctaHref}
                    target={plan.ctaHref.startsWith('http') ? '_blank' : undefined}
                    rel={plan.ctaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className={`btn btn--block ${ctaClass}`}
                  >
                    {plan.cta}
                  </a>
                )}
              </div>

              <div className="plan__includes">
                <span className="plan__includes-label">{plan.includesLabel}</span>
                <ul className="plan__items">
                  {plan.items.map((item) => (
                    <li key={item}>
                      <Icon name="check" size={16} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          )
        })}
      </div>

      <div className="guarantee">
        <span className="guarantee__icon">
          <Icon name={pricing.guarantee.icon as IconName} size={26} />
        </span>
        <div className="guarantee__body">
          <h3 className="guarantee__title">{pricing.guarantee.title}</h3>
          <p className="guarantee__text">{pricing.guarantee.text}</p>
        </div>
      </div>

      <div className="upcoming">
        <span className="section__badge">{pricing.upcoming.badge}</span>
        <h3 className="upcoming__title">{pricing.upcoming.title}</h3>
        <p className="upcoming__text">{pricing.upcoming.text}</p>
      </div>

      {pricing.note && <p className="pricing-note">{pricing.note}</p>}
    </Section>
  )
}