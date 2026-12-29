import { useEffect, useLayoutEffect, useRef } from 'react'

// An invisible layer over the whole page in AFK mode. It takes the click or key press that
// ends AFK mode, so that press never opens a link or types into a field underneath.
export default function AfkScreen({ onWake }) {
  const button = useRef(null)
  const before = useRef(null) // what had focus, to give it back afterwards

  // Runs before the browser takes focus off the hidden page.
  useLayoutEffect(() => {
    before.current = document.activeElement
    button.current.focus({ preventScroll: true })
  }, [])

  // Cleaned up after the page can take focus again.
  useEffect(() => () => before.current?.focus?.({ preventScroll: true }), [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return // leave browser shortcuts alone
      e.preventDefault()
      e.stopPropagation()
      onWake()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onWake])

  return (
    <button ref={button} type="button" className="afk-screen" onClick={onWake}>
      <span>Click anywhere to go back</span>
    </button>
  )
}
