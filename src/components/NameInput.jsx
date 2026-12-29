import { useEffect, useRef, useState } from 'react'

// Inline section name field. Enter or clicking away saves, Escape cancels.
// Calls onDone once, with the new name, or '' when cancelled or left empty.
export default function NameInput({ initial = '', onDone }) {
  const [name, setName] = useState(initial)
  const ref = useRef(null)
  const done = useRef(false)

  useEffect(() => {
    ref.current.select()
    ref.current.focus()
    ref.current.scrollIntoView({ block: 'nearest' })
  }, [])

  function finish(value) {
    if (done.current) return
    done.current = true
    onDone(value.trim())
  }

  return (
    <input
      ref={ref}
      className="name-input"
      value={name}
      onChange={(e) => setName(e.target.value)}
      onBlur={() => finish(name)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') finish(name)
        if (e.key === 'Escape') finish('')
      }}
      placeholder="Section name, like Education"
      aria-label="Section name"
      maxLength={60}
      autoComplete="off"
    />
  )
}
