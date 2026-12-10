import { content, type ContactMode } from '../content'
import Icon, { type IconName } from './Icon'
import Section from './Section'

interface PricingProps {
  onContactClick?: (mode: ContactMode) => void
}

export default function Pricing({ onContactClick }: PricingProps) {
  const { pricing } = content

  return (
    <Section id={pricing.id}>
      <header className="section__head section__head--center">
        <span className="section__badge">{pricing.badge}</span>
        <h2 className="section__title">{pricing.title}</h2>
        {pricing.subtitle && <p className="section__subtitle">{pricing.subtitle}</p>}
      </header>

      <div className="pricing-grid pricing-grid--3">
        {pricing.plans.map((plan) => {
          const isExternal = 'ctaHref' in plan && plan.ctaHref.startsWith('http')
          const ctaClass =
            plan.ctaStyle === 'blue'
              ? 'btn--blue'
              : plan.ctaStyle === 'dark'
                ? 'btn--light'
                : 'btn--ghost'
          return (
            <article
              key={plan.key}
              className={`plan ${'featured' in plan && plan.featured ? 'plan--featured' : ''}`}
            >
              {'featured' in plan && plan.featured && (
                <span className="plan__featured-pill">{plan.badge}</span>
              )}
              <div className="plan__head">
                <div>
                  <span className="plan__tag">{plan.tag}</span>
                  <h3 className="plan__name">{plan.name}</h3>
                </div>
                {!('featured' in plan && plan.featured) && (
                  <span className="plan__badge">{plan.badge}</span>
                )}
              </div>

              <p className="plan__price">{plan.price}</p>
              {'priceNote' in plan && plan.priceNote && (
                <p className="plan__price-note">{plan.priceNote}</p>
              )}
              <p className="plan__desc">{plan.description}</p>

              <div className="plan__actions">
                {plan.key === 'hosted' ? (
                  <button
                    type="button"
                    className={`btn btn--block ${ctaClass}`}
                    onClick={() => onContactClick?.('trial')}
                  >
                    {plan.cta}
                  </button>
                ) : plan.key === 'enterprise' ? (
                  <button
                    type="button"
                    className={`btn btn--block ${ctaClass}`}
                    onClick={() => onContactClick?.('talk')}
                  >
                    {plan.cta}
                  </button>
                ) : isExternal && 'ctaHref' in plan ? (
                  <a
                    href={plan.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`btn btn--block ${ctaClass}`}
                  >
                    {plan.cta}
                  </a>
                ) : (
                  <button
                    type="button"
                    className={`btn btn--block ${ctaClass}`}
                    onClick={() => onContactClick?.('trial')}
                  >
                    {plan.cta}
                  </button>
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

      {pricing.note && <p className="pricing-note">{pricing.note}</p>}
    </Section>
  )
}
