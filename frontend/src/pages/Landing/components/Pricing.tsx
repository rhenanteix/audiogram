import { content } from '../content'
import Icon from './Icon'
import Section from './Section'

export default function Pricing() {
  const { pricing, links } = content
  return (
    <Section id={pricing.id}>
      <header className="section__head">
        <span className="section__badge">{pricing.badge}</span>
        <h2 className="section__title">{pricing.title}</h2>
        {pricing.subtitle && <p className="section__subtitle">{pricing.subtitle}</p>}
      </header>

      <div className="pricing-grid pricing-grid--3">
        {pricing.plans.map((plan) => (
          <article
            key={plan.name}
            className={`plan ${plan.featured ? 'plan--featured' : ''}`}
          >
            <div className="plan__head">
              <h3 className="plan__name">{plan.name}</h3>
              <span className="plan__badge">{plan.badge}</span>
            </div>

            <p className="plan__price">{plan.price}</p>
            <p className="plan__desc">{plan.description}</p>

            <div className="plan__actions">
              <a
                href={plan.ctaHref}
                target={plan.ctaHref.startsWith('http') ? '_blank' : undefined}
                rel={plan.ctaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                className={`btn ${plan.featured ? 'btn--primary' : 'btn--ghost'} btn--block`}
              >
                {plan.cta}
              </a>
              {plan.secondaryCta && (
                <a
                  href={plan.secondaryHref}
                  className="btn btn--ghost btn--block"
                >
                  {plan.secondaryCta}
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

            <div className="plan__foot">
              <span className={`plan__avail plan__avail--${plan.availabilityType}`}>
                {plan.availability}
              </span>
              {plan.footnote && <p className="plan__footnote">{plan.footnote}</p>}
            </div>
          </article>
        ))}
      </div>

      <p className="pricing-note">{pricing.note}</p>

      <div className="section__actions">
        <a href={links.instagram} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg">
          {pricing.cta}
        </a>
      </div>
    </Section>
  )
}