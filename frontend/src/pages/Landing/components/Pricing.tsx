import { useState } from 'react'
import { Link } from 'react-router-dom'
import { content } from '../content'
import Icon, { type IconName } from './Icon'
import Section from './Section'

export default function Pricing() {
  const { pricing } = content
  const [annual, setAnnual] = useState(false)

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
          const price = annual && 'priceAnnual' in plan ? plan.priceAnnual : plan.price
          return (
            <article
              key={plan.key}
              className={`plan ${plan.featured ? 'plan--featured' : ''}`}
            >
              <div className="plan__head">
                <div>
                  <span className="plan__tag">{plan.tag}</span>
                  <h3 className="plan__name">{plan.name}</h3>
                </div>
                <span className="plan__badge">{plan.badge}</span>
              </div>

              <p className="plan__price">{price}</p>
              <p className="plan__desc">{plan.description}</p>

              {plan.featured && 'priceAnnual' in plan && (
                <div className="plan__toggle" role="group" aria-label="Periodicidade">
                  <button
                    type="button"
                    className={!annual ? 'is-active' : ''}
                    onClick={() => setAnnual(false)}
                  >
                    Mensal
                  </button>
                  <button
                    type="button"
                    className={annual ? 'is-active' : ''}
                    onClick={() => setAnnual(true)}
                  >
                    Anual <span className="plan__toggle-off">-17%</span>
                  </button>
                </div>
              )}

              <div className="plan__actions">
                {isInternal ? (
                  <Link
                    to={plan.ctaHref}
                    className={`btn btn--block ${plan.featured ? 'btn--primary' : 'btn--ghost'}`}
                  >
                    {plan.cta}
                  </Link>
                ) : (
                  <a
                    href={plan.ctaHref}
                    target={plan.ctaHref.startsWith('http') ? '_blank' : undefined}
                    rel={plan.ctaHref.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className={`btn btn--block ${plan.featured ? 'btn--primary' : 'btn--ghost'}`}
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

              {('footnote' in plan) && plan.footnote ? (
                <p className="plan__footnote">{plan.footnote}</p>
              ) : null}
            </article>
          )
        })}
      </div>

      <div className="pricing-pillars">
        {pricing.pillars.map((pillar) => (
          <article key={pillar.title} className="pillar">
            <span className="pillar__icon">
              <Icon name={pillar.icon as IconName} size={22} />
            </span>
            <h3 className="pillar__title">{pillar.title}</h3>
            <p className="pillar__text">{pillar.text}</p>
          </article>
        ))}
      </div>

      {pricing.note && <p className="pricing-note">{pricing.note}</p>}
    </Section>
  )
}