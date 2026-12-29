import { useState } from 'react'
import { useNow } from '../lib/useNow'
import NameInput from './NameInput'

const NAME_KEY = 'stargate.name.v1'

function loadName() {
  try {
    return localStorage.getItem(NAME_KEY) || 'Arif'
  } catch {
    return 'Arif'
  }
}

export default function Greeting() {
  const [name, setName] = useState(loadName)
  const now = useNow()
  const [editing, setEditing] = useState(false)

  function handleDone(next) {
    setEditing(false)
    if (!next) return
    setName(next)
    try {
      localStorage.setItem(NAME_KEY, next)
    } catch {
      // Storage blocked. The name lasts for this visit.
    }
  }

  return (
    <div className="greeting">
      <h1>
        Welcome back,
        {editing ? (
          <NameInput initial={name} label="Your name" placeholder="Your name" onDone={handleDone} />
        ) : (
          <button type="button" className="rename" onClick={() => setEditing(true)} title="Click to change the name">{name}</button>
        )}
      </h1>
      <p className="date">{now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' })}</p>
    </div>
  )
}
