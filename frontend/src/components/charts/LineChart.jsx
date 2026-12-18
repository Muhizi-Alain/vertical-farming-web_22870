import { useRef, useState } from 'react'

const W = 640
const H = 260
const PL = 56
const PR = 30
const PT = 16
const PB = 34

const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const tick = (t) => (t >= 10000 ? compact.format(t) : String(Math.round(t)))

function niceMax(v) {
  if (v <= 0) return 10
  const p = 10 ** Math.floor(Math.log10(v))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}

// line chart drawn with SVG. points looks like [{ label, value }]. Hover or arrow keys show a point
export default function LineChart({ points, unit = 'kg', label }) {
  const [active, setActive] = useState(null)
  const box = useRef(null)
  const max = niceMax(Math.max(...points.map((p) => p.value), 0))
  const x = (i) => PL + (points.length === 1 ? (W - PL - PR) / 2 : (i * (W - PL - PR)) / (points.length - 1))
  const y = (v) => PT + (H - PT - PB) * (1 - v / max)
  const ticks = [0, 1, 2, 3, 4].map((i) => (max * i) / 4)
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ')
  const area = `${line} L${x(points.length - 1).toFixed(1)} ${y(0)} L${x(0).toFixed(1)} ${y(0)} Z`
  const every = Math.ceil(points.length / 7)
  const current = active == null ? null : points[active]

  function onMove(e) {
    const r = box.current.getBoundingClientRect()
    const px = ((e.clientX - r.left) / r.width) * W
    let best = 0
    points.forEach((_, i) => {
      if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i
    })
    setActive(best)
  }

  function onKey(e) {
    const last = points.length - 1
    if (e.key === 'ArrowRight') setActive((a) => Math.min(last, a == null ? 0 : a + 1))
    else if (e.key === 'ArrowLeft') setActive((a) => Math.max(0, a == null ? last : a - 1))
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(last)
    else if (e.key === 'Escape') setActive(null)
    else return
    e.preventDefault()
  }

  return (
    <div
      className="chart"
      ref={box}
      tabIndex={0}
      role="group"
      aria-label={`${label}. Use the left and right arrow keys to read each point.`}
      onPointerMove={onMove}
      onPointerLeave={() => setActive(null)}
      onKeyDown={onKey}
      onFocus={() => active == null && setActive(points.length - 1)}
      onBlur={() => setActive(null)}
    >
      <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PL} x2={W - PR} y1={y(t)} y2={y(t)} className="chart-grid" />
            <text x={PL - 8} y={y(t) + 4} textAnchor="end" className="chart-text">{tick(t)}</text>
          </g>
        ))}
        <path d={area} className="chart-area" />
        <path d={line} className="chart-line" />
        {points.map((p, i) => (
          <g key={p.label}>
            {i % every === 0 && <text x={x(i)} y={H - 10} textAnchor="middle" className="chart-text">{p.label}</text>}
            <circle cx={x(i)} cy={y(p.value)} r={active === i ? 6 : 3.5} className={active === i ? 'chart-dot is-active' : 'chart-dot'} />
          </g>
        ))}
        {current && <line x1={x(active)} x2={x(active)} y1={PT} y2={H - PB} className="chart-cursor" />}
      </svg>
      {current && (
        <div className="chart-tip" style={{ left: `${(x(active) / W) * 100}%`, top: `${(y(current.value) / H) * 100}%` }}>
          <strong>{current.label}</strong>
          <span>{current.value} {unit}</span>
        </div>
      )}
      <span className="sr-only" aria-live="polite">{current ? `${current.label}: ${current.value} ${unit}` : ''}</span>
    </div>
  )
}
