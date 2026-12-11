import { useEffect, useState } from 'react'

function greetingFor(hour) {
  if (hour < 5) return 'Working late'
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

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
  const seconds = part('second')
  const date = now.toLocaleDateString(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="clock" aria-live="off">
      <p className="greeting">{greetingFor(now.getHours())}</p>
      <time className="time" dateTime={now.toISOString()}>
        {time}
        <span className="seconds">{seconds}</span>
      </time>
      <p className="date">{date}</p>
    </div>
  )
}
