import { content } from '../content'
import Icon from './Icon'
import Section from './Section'

export default function Developers() {
  return (
    <Section id="desenvolvedores">
      <div className="dev">
        <div className="dev__content">
          <h2 className="section__title">{content.developers.title}</h2>
          <p className="section__subtitle">{content.developers.subtitle}</p>
          <ul className="dev__list">
            {content.developers.bullets.map((b) => (
              <li key={b}>
                <Icon name="check" size={18} />
                {b}
              </li>
            ))}
          </ul>
          <div className="dev__actions">
            <a href="#contato" className="btn btn--primary">
              {content.developers.cta}
            </a>
            <a href="#contato" className="btn btn--ghost">
              {content.developers.ctaSecondary}
            </a>
          </div>
        </div>
        <div className="dev__code">
          <div className="dev__code-head">
            <span className="dev__dot" />
            <span className="dev__dot" />
            <span className="dev__dot" />
            <span className="dev__code-title">{content.developers.codeTitle}</span>
          </div>
          <pre className="dev__pre">
            <code>{content.developers.code}</code>
          </pre>
          <p className="dev__note">{content.developers.note}</p>
        </div>
      </div>
    </Section>
  )
}