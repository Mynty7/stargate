import { memo, useEffect, useRef } from 'react'

// Fixed seed, so the sky is the same on every visit.
function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

function prepare(canvas, width, height) {
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  return ctx
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}

const STAR_COLORS = ['255 255 255', '190 215 255', '214 196 255']

function drawStars(canvas) {
  const { innerWidth: w, innerHeight: h } = window
  const ctx = prepare(canvas, w, h)
  const random = seededRandom(7)
  const count = Math.round((w * h) / 2600)
  for (let i = 0; i < count; i++) {
    const x = random() * w
    const y = random() * h
    const size = random() ** 6 // mostly tiny, a few bright
    const color = STAR_COLORS[Math.floor(random() * 3)]
    if (size > 0.45) dot(ctx, x, y, 5 * size, `rgb(${color} / 0.12)`)
    dot(ctx, x, y, 0.45 + size * 1.2, `rgb(${color} / ${0.35 + random() * 0.55})`)
  }
}

const SIZE = 1300

function drawSpiral(canvas) {
  const ctx = prepare(canvas, SIZE, SIZE)
  const random = seededRandom(42)
  const c = SIZE / 2
  const spread = () => random() + random() + random() - 1.5
  ctx.globalCompositeOperation = 'lighter'

  const glow = ctx.createRadialGradient(c, c, 0, c, c, c * 0.8)
  glow.addColorStop(0, 'rgb(150 130 255 / 0.5)')
  glow.addColorStop(0.35, 'rgb(90 80 230 / 0.2)')
  glow.addColorStop(1, 'rgb(60 60 200 / 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, SIZE, SIZE)

  // Two arms winding out from the core, with soft dust under the stars.
  for (let i = 0; i < 5200; i++) {
    const t = random() ** 0.7
    const radius = 50 + t * (c - 90)
    const angle = (i % 2) * Math.PI + t * 7.2 + spread() * (0.55 - t * 0.2)
    const r = radius + spread() * 45
    const x = c + r * Math.cos(angle)
    const y = c + r * Math.sin(angle)
    const hue = 212 + t * 58 + spread() * 18
    const fade = 1 - t * 0.75
    if (i % 9 === 0) dot(ctx, x, y, 14 + random() * 26, `hsl(${hue} 85% 60% / ${0.035 * fade})`)
    dot(ctx, x, y, 0.4 + random() * 1.1, `hsl(${hue} 95% 82% / ${(0.25 + random() * 0.65) * fade})`)
  }
}

function Galaxy() {
  const stars = useRef(null)
  const spiral = useRef(null)

  useEffect(() => {
    drawSpiral(spiral.current)
    const draw = () => drawStars(stars.current)
    draw()
    window.addEventListener('resize', draw)
    return () => window.removeEventListener('resize', draw)
  }, [])

  return (
    <div className="galaxy" aria-hidden="true">
      <canvas ref={stars} className="stars" />
      <div className="tilt"><canvas ref={spiral} className="spiral" /></div>
    </div>
  )
}

export default memo(Galaxy)
