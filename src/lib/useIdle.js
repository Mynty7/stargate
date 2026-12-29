import { useCallback, useEffect, useState } from 'react'

const EVENTS = ['pointermove', 'pointerdown', 'keydown', 'input', 'wheel', 'scroll']

// True once nothing on the page has been touched for `ms`. It stays true until wake() is called.
// Only time with the page on screen counts, so coming back from another tab shows the links.
export function useIdle(ms) {
  const [idle, setIdle] = useState(false)

  useEffect(() => {
    if (idle) return
    let timer
    let lastPointer = ''
    const restart = (e) => {
      // Browsers can repeat a move event when the page changes under a resting mouse.
      if (e?.type === 'pointermove') {
        const pointer = `${e.screenX},${e.screenY}`
        if (pointer === lastPointer) return
        lastPointer = pointer
      }
      clearTimeout(timer)
      if (!document.hidden) timer = setTimeout(() => setIdle(true), ms)
    }
    restart()
    const options = { capture: true, passive: true }
    EVENTS.forEach((name) => window.addEventListener(name, restart, options))
    document.addEventListener('visibilitychange', restart)
    return () => {
      clearTimeout(timer)
      EVENTS.forEach((name) => window.removeEventListener(name, restart, options))
      document.removeEventListener('visibilitychange', restart)
    }
  }, [idle, ms])

  const wake = useCallback(() => setIdle(false), [])
  return [idle, wake]
}
