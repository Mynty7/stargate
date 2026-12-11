import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Agenda from './components/Agenda'
import Clock from './components/Clock'
import LinkCard from './components/LinkCard'
import LinkForm from './components/LinkForm'
import { SAMPLE_LINKS, hostOf, loadLinks, newId, saveLinks } from './lib/links'

export default function App() {
  const [links, setLinks] = useState(loadLinks)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(undefined) // undefined = closed, null = adding, object = editing
  const [removed, setRemoved] = useState(null) // { link, index } for undo
  const searchRef = useRef(null)

  useEffect(() => saveLinks(links), [links])

  // Press "/" to search, "n" to add a link.
  useEffect(() => {
    const onKey = (e) => {
      if (editing !== undefined || e.metaKey || e.ctrlKey || e.altKey) return
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return
      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === 'n') {
        e.preventDefault()
        setEditing(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing])

  useEffect(() => {
    if (!removed) return
    const t = setTimeout(() => setRemoved(null), 6000)
    return () => clearTimeout(t)
  }, [removed])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return links
    return links.filter((l) => l.name.toLowerCase().includes(q) || hostOf(l.url).includes(q))
  }, [links, query])

  const closeForm = useCallback(() => setEditing(undefined), [])

  function handleSave(data) {
    if (editing) {
      setLinks((prev) => prev.map((l) => (l.id === editing.id ? { ...l, ...data } : l)))
    } else {
      setLinks((prev) => [...prev, { id: newId(), ...data }])
    }
    setEditing(undefined)
  }

  function handleDelete(link) {
    const index = links.findIndex((l) => l.id === link.id)
    setLinks((prev) => prev.filter((l) => l.id !== link.id))
    setRemoved({ link, index })
  }

  function undoDelete() {
    if (!removed) return
    setLinks((prev) => {
      const next = [...prev]
      next.splice(Math.min(removed.index, next.length), 0, removed.link)
      return next
    })
    setRemoved(null)
  }

  return (
    <div className="app">
      <header className="band">
        <Clock />
        <Agenda />
      </header>

      <main className="links">
        <div className="toolbar">
          <h1>Your links <span className="count">{links.length}</span></h1>
          <input
            ref={searchRef}
            className="search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search links  ( / )"
            aria-label="Search links"
          />
          <button type="button" className="primary" onClick={() => setEditing(null)}>
            Add link
          </button>
        </div>

        {links.length === 0 ? (
          <div className="empty">
            <p>No links yet. Add the sites and tools you open every day.</p>
            <div className="empty-actions">
              <button type="button" className="primary" onClick={() => setEditing(null)}>Add your first link</button>
              <button type="button" className="ghost" onClick={() => setLinks(SAMPLE_LINKS)}>Restore sample links</button>
            </div>
          </div>
        ) : visible.length === 0 ? (
          <p className="empty">Nothing matches “{query}”.</p>
        ) : (
          <ul className="grid">
            {visible.map((link) => (
              <LinkCard key={link.id} link={link} onEdit={setEditing} onDelete={handleDelete} />
            ))}
          </ul>
        )}
      </main>

      {editing !== undefined && <LinkForm initial={editing} onSave={handleSave} onClose={closeForm} />}

      {removed && (
        <div className="toast" role="status">
          Removed {removed.link.name}
          <button type="button" onClick={undoDelete}>Undo</button>
        </div>
      )}
    </div>
  )
}
