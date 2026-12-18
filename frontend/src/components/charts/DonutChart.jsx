// donut chart drawn with SVG. segments looks like [{ label, value, color }]
const R = 70
const C = 2 * Math.PI * R

export default function DonutChart({ segments, centerValue, centerLabel, label }) {
  const total = segments.reduce((s, x) => s + x.value, 0)
  let acc = 0
  return (
    <svg className="donut" viewBox="0 0 180 180" role="img" aria-label={label}>
      <circle cx="90" cy="90" r={R} className="donut-track" />
      {total > 0 &&
        segments.filter((s) => s.value > 0).map((s) => {
          const gap = segments.filter((x) => x.value > 0).length > 1 ? 2 : 0
          const len = Math.max(0, (s.value / total) * C - gap)
          const el = (
            <circle
              key={s.label}
              cx="90"
              cy="90"
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth="22"
              strokeDasharray={`${len} ${C - len}`}
              strokeDashoffset={-acc}
              transform="rotate(-90 90 90)"
            />
          )
          acc += (s.value / total) * C
          return el
        })}
      <text x="90" y="92" textAnchor="middle" className="donut-value">{centerValue}</text>
      <text x="90" y="112" textAnchor="middle" className="donut-label">{centerLabel}</text>
    </svg>
  )
}
