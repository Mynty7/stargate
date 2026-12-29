import { useState } from 'react'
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
    <h1 className="greeting">
      Welcome back,
      {editing ? (
        <NameInput initial={name} label="Your name" placeholder="Your name" onDone={handleDone} />
      ) : (
        <button type="button" className="rename" onClick={() => setEditing(true)} title="Click to change the name">{name}</button>
      )}
    </h1>
  )
}
