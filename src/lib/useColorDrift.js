import { useEffect } from 'react'

const START = 68 // degrees around the colour wheel: blue and purple become violet and pink
const hue = (degrees) => ({ filter: `hue-rotate(${degrees}deg)` })

// While `on`, shifts the element to new colours, then drifts slowly through the whole wheel.
// Turning it off eases back to the normal colours from wherever the drift had got to.
export function useColorDrift(ref, on) {
  useEffect(() => {
    if (!on) return
    const el = ref.current
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const still = el.animate([hue(START), hue(START)], { duration: 1, fill: 'forwards' })
      return () => still.cancel()
    }
    const shift = el.animate([hue(0), hue(START)], { duration: 2500, easing: 'ease-in-out' })
    const drift = el.animate([hue(START), hue(START + 360)], { delay: 2500, duration: 150_000, iterations: Infinity })
    return () => {
      const current = parseFloat(getComputedStyle(el).filter.slice('hue-rotate('.length)) || 0
      const degrees = current % 360
      shift.cancel()
      drift.cancel()
      el.animate([hue(degrees), hue(degrees > 180 ? 360 : 0)], { duration: 1000, easing: 'ease-out' })
    }
  }, [ref, on])
}
