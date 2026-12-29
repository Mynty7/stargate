import { useEffect } from 'react'

const CYCLE_MS = 15_000 // one trip through red, green, blue and everything between
const EASE_IN_MS = 1500
const VIVID = 1.5
const colors = (degrees, saturation) => ({ filter: `hue-rotate(${degrees}deg) saturate(${saturation})` })

// While `on`, runs the element through the whole colour wheel, like RGB lighting.
// Turning it off eases back to the normal colours from wherever the cycle had got to.
export function useColorCycle(ref, on) {
  useEffect(() => {
    if (!on) return
    const el = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const still = el.animate([colors(68, 1), colors(68, 1)], { duration: 1, fill: 'forwards' })
      return () => still.cancel()
    }
    const start = (EASE_IN_MS / CYCLE_MS) * 360 // already moving at full speed when the cycle takes over
    const easeIn = el.animate([colors(0, 1), colors(start, VIVID)], { duration: EASE_IN_MS })
    const cycle = el.animate([colors(start, VIVID), colors(start + 360, VIVID)], { delay: EASE_IN_MS, duration: CYCLE_MS, iterations: Infinity })
    return () => {
      const [turned = 0, saturation = 1] = (getComputedStyle(el).filter.match(/[\d.]+/g) ?? []).map(Number)
      const degrees = turned % 360
      easeIn.cancel()
      cycle.cancel()
      el.animate([colors(degrees, saturation), colors(degrees > 180 ? 360 : 0, 1)], { duration: 1000, easing: 'ease-out' })
    }
  }, [ref, on])
}
