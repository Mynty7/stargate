import { useEffect, useLayoutEffect, useRef } from 'react'
import { dot, prepare, seededRandom } from '../lib/sky'
import { useColorDrift } from '../lib/useColorDrift'
import { useNow } from '../lib/useNow'

// The clock is a spiral galaxy seen at an angle. Every second a new star ignites along its
// two arms, from the core outwards. When the minute turns, a shockwave clears the arms.
// In AFK mode it grows from its place in the header to fill the window.

const W = 400
const H = 200
const FLATTEN = 0.44
const TILT = -0.13
const TURN_MS = 120_000 // one full rotation

const SECOND_STARS = (() => {
  const random = seededRandom(5)
  return Array.from({ length: 60 }, (_, i) => {
    const t = Math.floor(i / 2) / 29
    return {
      // Scattered a little off the arm, so it reads as stars and not as beads on a string.
      r: 104 + t * 80 + (random() - 0.5) * 17,
      angle: (i % 2) * Math.PI + t * 4.4 + (random() - 0.5) * 0.09,
      hue: 205 + t * 70,
      size: 1.1 + random() ** 2 * 1.7,
    }
  })
})()

function makeDust(count, seed, scale) {
  const random = seededRandom(seed)
  const spread = () => random() + random() + random() - 1.5
  return Array.from({ length: count }, (_, i) => {
    const t = random()
    return {
      r: 50 + t * 138 + spread() * 12,
      angle: (i % 2) * Math.PI - 2.8 + t * 7.2 + spread() * 0.4,
      size: (0.35 + random() * 0.65) * scale,
      color: `hsl(${208 + t * 66} 95% 80% / ${0.15 + random() * 0.45})`,
    }
  })
}

const DUST = makeDust(900, 11, 1)
const FINE_DUST = makeDust(2600, 23, 0.45) // smaller and denser, so it still looks like dust enlarged

// A halo that fades out softly. Flat circles are enough at header size.
function softDot(ctx, x, y, r, hue, strength) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, r)
  halo.addColorStop(0, `hsl(${hue} 100% 72% / ${0.75 * strength})`)
  halo.addColorStop(0.4, `hsl(${hue} 100% 66% / ${0.22 * strength})`)
  halo.addColorStop(1, `hsl(${hue} 100% 60% / 0)`)
  dot(ctx, x, y, r, halo)
}

function place(r, angle) {
  const x = r * Math.cos(angle)
  const y = r * Math.sin(angle) * FLATTEN
  return [
    W / 2 + x * Math.cos(TILT) - y * Math.sin(TILT),
    H / 2 + x * Math.sin(TILT) + y * Math.cos(TILT),
  ]
}

function drawFlare(ctx, x, y, power) {
  dot(ctx, x, y, 10 * power, `rgb(170 200 255 / ${0.25 * power})`)
  ctx.strokeStyle = `rgb(235 240 255 / ${0.9 * power})`
  ctx.lineWidth = 1
  ctx.beginPath()
  const reach = 13 * power
  ctx.moveTo(x - reach, y)
  ctx.lineTo(x + reach, y)
  ctx.moveTo(x, y - reach)
  ctx.lineTo(x, y + reach)
  ctx.stroke()
}

function drawGalaxy(ctx, time, still, large) {
  const date = new Date(time)
  const second = date.getSeconds()
  const part = still ? 1 : date.getMilliseconds() / 1000 // how far into this second
  const turn = still ? 0 : ((time % TURN_MS) / TURN_MS) * Math.PI * 2

  ctx.clearRect(0, 0, W, H)
  ctx.globalCompositeOperation = 'lighter'

  ctx.save()
  ctx.translate(W / 2, H / 2)
  ctx.rotate(TILT)
  ctx.scale(1, FLATTEN)
  const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 195)
  glow.addColorStop(0, 'rgb(122 104 255 / 0.5)')
  glow.addColorStop(0.5, 'rgb(84 78 226 / 0.26)')
  glow.addColorStop(1, 'rgb(70 60 210 / 0)')
  dot(ctx, 0, 0, 195, glow)

  if (!still && second === 0) {
    ctx.strokeStyle = `rgb(200 190 255 / ${0.8 * (1 - part)})`
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(0, 0, 30 + part * 160, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.restore()

  for (const d of large ? FINE_DUST : DUST) {
    const [x, y] = place(d.r, d.angle + turn)
    dot(ctx, x, y, d.size, d.color)
  }

  SECOND_STARS.forEach((s, i) => {
    const [x, y] = place(s.r, s.angle + turn)
    const lit = i <= second
    // The last minute's stars fade as the shockwave passes, instead of vanishing.
    const strength = lit ? 1 : !still && second === 0 ? 1 - part : 0
    if (strength > 0) {
      if (large) softDot(ctx, x, y, s.size * 4.5, s.hue, strength)
      else dot(ctx, x, y, s.size * 2.8, `hsl(${s.hue} 100% 68% / ${0.28 * strength})`)
      dot(ctx, x, y, large ? s.size * 0.6 : s.size, `hsl(${s.hue} 100% 84% / ${strength})`)
    }
    if (i === second) drawFlare(ctx, x, y, still ? 0.5 : 1 - part * 0.6)
    else if (!still && i === second - 1) drawFlare(ctx, x, y, 0.4 * (1 - part))
  })
}

const GROW_MS = 1400 // matches the .clock transition in index.css

// Wide windows fit the whole galaxy. On a phone held upright its arms run off the sides.
function afkWidth() {
  const { innerWidth: w, innerHeight: h } = window
  return Math.min(h * 1.9, w > h ? w : w * 1.6)
}

export default function Clock({ afk }) {
  const now = useNow()
  const root = useRef(null)
  const canvas = useRef(null)
  const wasAfk = useRef(false)
  useColorDrift(root, afk)

  useLayoutEffect(() => {
    if (!afk) return
    const el = root.current
    const page = document.documentElement
    page.style.overflow = 'hidden'
    const grow = () => {
      const x = window.innerWidth / 2 - (el.offsetLeft - window.scrollX + el.offsetWidth / 2)
      const y = window.innerHeight / 2 - (el.offsetTop - window.scrollY + el.offsetHeight / 2)
      el.style.transform = `translate(${x}px, ${y}px) scale(${afkWidth() / el.offsetWidth})`
    }
    grow()
    window.addEventListener('resize', grow)
    return () => {
      window.removeEventListener('resize', grow)
      page.style.overflow = ''
      el.style.transform = ''
    }
  }, [afk])

  useEffect(() => {
    let large = afk || wasAfk.current
    wasAfk.current = afk
    let ctx = prepare(canvas.current, W, H, large ? afkWidth() / W : 1)
    // Extra detail is only needed while enlarged, including on the way back.
    const settle = afk || !large ? 0 : setTimeout(() => {
      large = false
      ctx = prepare(canvas.current, W, H)
    }, GROW_MS)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame
    let last = 0
    const tick = () => {
      frame = requestAnimationFrame(tick)
      const time = Date.now()
      // About 30 frames a second, or one when the person prefers less motion.
      if (reduced.matches ? Math.floor(time / 1000) === Math.floor(last / 1000) : time - last < 32) return
      last = time
      drawGalaxy(ctx, time, reduced.matches, large)
    }
    tick()
    return () => {
      cancelAnimationFrame(frame)
      clearTimeout(settle)
    }
  }, [afk])

  const parts = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const part = (type) => parts.find((p) => p.type === type)?.value ?? ''
  const sep = parts.find((p) => p.type === 'literal')?.value ?? ':'

  return (
    <div ref={root} className="clock">
      <canvas ref={canvas} aria-hidden="true" />
      <time className="time" dateTime={now.toISOString()}>
        {part('hour')}{sep}{part('minute')}
        <span className="seconds">{part('second')}</span>
      </time>
    </div>
  )
}
