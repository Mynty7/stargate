import { useEffect, useState } from 'react'

// 60 crystals in a circle. They light up one per second, from blue to purple.
const point = (angle, r) => {
  const a = ((angle - 90) * Math.PI) / 180
  return `${(200 + r * Math.cos(a)).toFixed(2)} ${(200 + r * Math.sin(a)).toFixed(2)}`
}
const CRYSTALS = Array.from({ length: 60 }, (_, i) => ({
  d: `M${point(i * 6 - 1.8, 184)} L${point(i * 6, 192)} L${point(i * 6 + 1.8, 184)} L${point(i * 6, 173)}Z`,
  fill: `hsl(${205 + i * 1.2} 100% 74%)`,
}))

export default function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    // Tick on the second boundary so the display never lags.
    let timer
    const tick = () => {
      setNow(new Date())
      timer = setTimeout(tick, 1000 - (Date.now() % 1000))
    }
    timer = setTimeout(tick, 1000 - (Date.now() % 1000))
    return () => clearTimeout(timer)
  }, [])

  const parts = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const part = (type) => parts.find((p) => p.type === type)?.value ?? ''
  const sep = parts.find((p) => p.type === 'literal')?.value ?? ':'
  const time = `${part('hour')}${sep}${part('minute')}`
  const second = now.getSeconds()
  const date = now.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="clock">
      <svg viewBox="0 0 400 400" aria-hidden="true">
        {CRYSTALS.map(({ d, fill }, i) => (
          <path key={d} d={d} className="crystal" style={i <= second ? { fill } : undefined} />
        ))}
      </svg>
      <time className="time" dateTime={now.toISOString()}>
        {time}
        <span className="seconds">{part('second')}</span>
      </time>
      <p className="date">{date}</p>
    </div>
  )
}
