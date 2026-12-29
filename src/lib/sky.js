// Drawing helpers shared by the background and the clock.

// Fixed seed, so the sky is the same on every visit.
export function seededRandom(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  }
}

// Sizes a canvas for sharp drawing in CSS pixels.
export function prepare(canvas, width, height) {
  const scale = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = width * scale
  canvas.height = height * scale
  const ctx = canvas.getContext('2d')
  ctx.scale(scale, scale)
  return ctx
}

export function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
}
