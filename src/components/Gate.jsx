// The Stargate: two gold arms around a warp field. The 60 crystals on the ring
// charge up one per second, so the ring is also the second hand.

const C = 260
const point = (angle, r) => {
  const a = ((angle - 90) * Math.PI) / 180
  return `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`
}

// Curved armour plate between two angles (0 = top, clockwise). The ends are cut at a slant.
function plate(from, to, inner, outer, slant = 5) {
  return `M${point(from + slant, inner)} L${point(from, outer)} A${outer} ${outer} 0 0 1 ${point(to, outer)} L${point(to - slant, inner)} A${inner} ${inner} 0 0 0 ${point(from + slant, inner)}Z`
}

// Blade that rises off the ring: wide at the ring, narrowing to a point.
function blade(from, to, tipAngle, tipR, base) {
  return `M${point(from, base)} Q${point(from, tipR - 8)} ${point(tipAngle, tipR)} Q${point((from + to) / 2, base + 16)} ${point(to, base)} A${base} ${base} 0 0 0 ${point(from, base)}Z`
}

const CRYSTALS = Array.from({ length: 60 }, (_, i) => `M${point(i * 6 - 1.7, 181)} L${point(i * 6, 188)} L${point(i * 6 + 1.7, 181)} L${point(i * 6, 171)}Z`)

function Arm() {
  return (
    <>
      <path d={blade(58, 104, 28, 256, 212)} fill="url(#gold-deep)" />
      <path d={blade(122, 76, 152, 256, 212)} fill="url(#gold-deep)" />
      <path d={plate(22, 158, 194, 220)} fill="url(#gold)" />
      <path d={plate(30, 86, 200, 206, 1)} fill="#5b3a0c" opacity="0.55" />
      <path d={plate(94, 150, 200, 206, 1)} fill="#5b3a0c" opacity="0.55" />
      <path d={plate(66, 114, 190, 236, 7)} fill="url(#gold)" stroke="#5b3a0c" strokeWidth="1.5" />
      <path d={`M${point(80, 213)} L${point(90, 229)} L${point(100, 213)} L${point(90, 197)}Z`} fill="url(#crystal)" stroke="#fff1c4" strokeWidth="1.5" />
    </>
  )
}

export default function Gate({ second, children }) {
  return (
    <div className="gate">
      <div className="warp" aria-hidden="true" />
      <svg className="gate-frame" viewBox="0 0 520 520" aria-hidden="true">
        <defs>
          <linearGradient id="gold" x1="0" y1="0" x2="0.35" y2="1">
            <stop offset="0" stopColor="#fff0bd" />
            <stop offset="0.3" stopColor="#e9b84f" />
            <stop offset="0.7" stopColor="#b27a22" />
            <stop offset="1" stopColor="#f0c768" />
          </linearGradient>
          <linearGradient id="gold-deep" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9a441" />
            <stop offset="1" stopColor="#7a4d12" />
          </linearGradient>
          <linearGradient id="crystal" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#e6fbff" />
            <stop offset="0.5" stopColor="#4cc4ff" />
            <stop offset="1" stopColor="#2a5cf0" />
          </linearGradient>
        </defs>
        {CRYSTALS.map((d, i) => (
          <path key={i} d={d} className={i <= second ? 'crystal lit' : 'crystal'} />
        ))}
        <g className="arm arm-right"><Arm /></g>
        <g transform={`matrix(-1 0 0 1 ${2 * C} 0)`}><g className="arm arm-right"><Arm /></g></g>
      </svg>
      <div className="gate-content">{children}</div>
    </div>
  )
}
