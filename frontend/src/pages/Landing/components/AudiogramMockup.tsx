export default function AudiogramMockup() {
  const freqs = [125, 250, 500, 1000, 2000, 4000, 8000]
  const right = [10, 15, 20, 25, 30, 35, 40]
  const left = [25, 30, 35, 40, 45, 50, 55]

  const x = (i: number) => 70 + i * 46
  const y = (db: number) => 40 + (db / 120) * 200

  const poly = (arr: number[]) => arr.map((db, i) => `${x(i)},${y(db)}`).join(' ')

  return (
    <svg
      className="audiogram"
      viewBox="0 0 420 300"
      role="img"
      aria-label="Exemplo ilustrativo de audiograma com curvas para orelha direita e esquerda"
    >
      <rect x="0" y="0" width="420" height="300" rx="16" className="audiogram-bg" />

      {/* grid horizontal */}
      {[0, 20, 40, 60, 80, 100, 120].map((db) => (
        <g key={db}>
          <line x1="60" y1={y(db)} x2="400" y2={y(db)} className="audiogram-grid" />
          <text x="46" y={y(db) + 4} className="audiogram-label" textAnchor="end">
            {db}
          </text>
        </g>
      ))}

      {/* grid vertical + rótulos de frequência */}
      {freqs.map((f, i) => (
        <g key={f}>
          <line x1={x(i)} y1="30" x2={x(i)} y2="250" className="audiogram-grid" />
          <text x={x(i)} y="272" className="audiogram-label" textAnchor="middle">
            {f >= 1000 ? `${f / 1000}k` : f}
          </text>
        </g>
      ))}

      {/* eixos */}
      <line x1="60" y1="30" x2="60" y2="250" className="audiogram-axis" />
      <line x1="60" y1="250" x2="400" y2="250" className="audiogram-axis" />

      {/* curva direita (O) */}
      <polyline points={poly(right)} className="audiogram-line audiogram-line--right" />
      {right.map((db, i) => (
        <circle key={`r${i}`} cx={x(i)} cy={y(db)} r="4.5" className="audiogram-dot--right" />
      ))}

      {/* curva esquerda (X) */}
      <polyline points={poly(left)} className="audiogram-line audiogram-line--left" />
      {left.map((db, i) => (
        <path
          key={`l${i}`}
          d={`M${x(i) - 4},${y(db) - 4} L${x(i) + 4},${y(db) + 4} M${x(i) + 4},${y(db) - 4} L${x(i) - 4},${y(db) + 4}`}
          className="audiogram-x"
        />
      ))}

      <text x="70" y="22" className="audiogram-title">
        Audiograma — exemplo
      </text>
    </svg>
  )
}