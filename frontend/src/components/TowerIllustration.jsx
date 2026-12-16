// Original illustration drawn for this project: a grow tower, tier by tier, under LED strips.
export default function TowerIllustration({ className = '' }) {
  const tiers = [0, 1, 2, 3, 4]
  return (
    <svg className={className} viewBox="0 0 360 440" role="img" aria-label="Illustration of a vertical grow tower with five tiers of leafy plants under LED lights">
      <defs>
        <linearGradient id="led" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#d9a8ff" stopOpacity=".85" />
          <stop offset="1" stopColor="#d9a8ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse cx="180" cy="414" rx="130" ry="14" fill="#0c1f14" opacity=".35" />
      <rect x="62" y="22" width="236" height="388" rx="18" fill="#eadfc8" />
      <rect x="62" y="22" width="236" height="388" rx="18" fill="none" stroke="#14301f" strokeWidth="3" />
      {tiers.map((i) => {
        const y = 40 + i * 74
        return (
          <g key={i}>
            <rect x="80" y={y} width="200" height="8" rx="4" fill="#a45cd6" />
            <path d={`M84 ${y + 8}h192l22 52H62z`} fill="url(#led)" />
            <rect x="74" y={y + 58} width="212" height="10" rx="3" fill="#14301f" />
            <rect x="74" y={y + 68} width="212" height="3" fill="#2f6b3f" opacity=".5" />
            {[0, 1, 2, 3, 4, 5].map((j) => {
              const x = 94 + j * 34
              const lean = (i + j) % 2 ? 1 : -1
              return (
                <g key={j} transform={`translate(${x} ${y + 58})`}>
                  <path d={`M0 0c${-2 * lean} -14 ${-10 * lean} -22 ${-14 * lean} -26c10 0 ${18 * lean} 8 ${14 * lean} 26z`} fill={(i + j) % 3 ? '#4f9a54' : '#7cbf5a'} />
                  <path d={`M0 0c${2 * lean} -18 ${12 * lean} -28 ${16 * lean} -30c-8 4 ${-16 * lean} 14 ${-16 * lean} 30z`} fill="#2f6b3f" />
                  <path d="M0 0v-20" stroke="#b7e04a" strokeWidth="2.4" strokeLinecap="round" />
                </g>
              )
            })}
          </g>
        )
      })}
      <rect x="170" y="10" width="20" height="14" rx="3" fill="#14301f" />
    </svg>
  )
}
