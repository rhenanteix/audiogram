import { content } from '../content'
import Section from './Section'

export default function Pricing() {
  const { pricing } = content
  const { columns, rows, ctas } = pricing

  return (
    <Section id={pricing.id}>
      <header className="section__head">
        <span className="section__badge">{pricing.badge}</span>
        <h2 className="section__title">{pricing.title}</h2>
        {pricing.subtitle && <p className="section__subtitle">{pricing.subtitle}</p>}
      </header>

      {/* Desktop: tabela comparativa */}
      <div className="compare__table" role="table" aria-label="Comparativo de formatos">
        <div className="compare__row compare__row--head" role="row">
          <div className="compare__cell compare__cell--label" role="columnheader" />
          {columns.map((col) => (
            <div key={col.key} className="compare__cell compare__cell--head" role="columnheader">
              <span className="compare__colname">{col.name}</span>
              <span className="compare__coltag">{col.tag}</span>
              <span className="plan__badge">{col.badge}</span>
            </div>
          ))}
        </div>
        {rows.map((row) => (
          <div key={row.label} className="compare__row" role="row">
            <div className="compare__cell compare__cell--label" role="rowheader">
              {row.label}
            </div>
            {columns.map((col) => (
              <div key={col.key} className="compare__cell" role="cell">
                {row.values[col.key]}
              </div>
            ))}
          </div>
        ))}
        <div className="compare__row compare__row--cta" role="row">
          <div className="compare__cell compare__cell--label" role="rowheader" />
          {columns.map((col) => {
            const cta = ctas[col.key]
            return (
              <div key={col.key} className="compare__cell" role="cell">
                <a
                  href={cta.href}
                  target={cta.href.startsWith('http') ? '_blank' : undefined}
                  rel={cta.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                  className={`btn btn--block ${col.key === 'clinic' ? 'btn--primary' : 'btn--ghost'}`}
                >
                  {cta.label}
                </a>
              </div>
            )
          })}
        </div>
      </div>

      {/* Mobile: cards comparativos */}
      <div className="compare__cards">
        {columns.map((col) => {
          const cta = ctas[col.key]
          return (
            <article key={col.key} className="compare-card">
              <div className="compare-card__head">
                <div>
                  <span className="compare__colname">{col.name}</span>
                  <span className="compare__coltag">{col.tag}</span>
                </div>
                <span className="plan__badge">{col.badge}</span>
              </div>
              <ul className="compare-card__list">
                {rows.map((row) => (
                  <li key={row.label}>
                    <span className="compare-card__label">{row.label}</span>
                    <span className="compare-card__value">{row.values[col.key]}</span>
                  </li>
                ))}
              </ul>
              <a
                href={cta.href}
                target={cta.href.startsWith('http') ? '_blank' : undefined}
                rel={cta.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className={`btn btn--block ${col.key === 'clinic' ? 'btn--primary' : 'btn--ghost'}`}
              >
                {cta.label}
              </a>
            </article>
          )
        })}
      </div>

      {pricing.note && <p className="pricing-note">{pricing.note}</p>}
    </Section>
  )
}