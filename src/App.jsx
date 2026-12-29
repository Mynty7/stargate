import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Calendar from './components/Calendar'
import Clock from './components/Clock'
import LinkForm from './components/LinkForm'
import NameInput from './components/NameInput'
import Section from './components/Section'
import { loadCalendar, saveCalendar } from './lib/calendar'
import { SAMPLE_SECTIONS, hostOf, insertAt, loadSections, moveLink, newId, saveSections } from './lib/links'

export default function App() {
  const [sections, setSections] = useState(loadSections)
  const [calendar, setCalendar] = useState(loadCalendar)
  const [query, setQuery] = useState('')
  const [form, setForm] = useState(null) // null = closed, else { link, sectionId }; link is null when adding
  const [namingSection, setNamingSection] = useState(false)
  const [removed, setRemoved] = useState(null) // { name, restore } for undo
  const searchRef = useRef(null)

  useEffect(() => saveSections(sections), [sections])
  useEffect(() => saveCalendar(calendar), [calendar])

  // Press "/" to search, "n" to add a link.
  useEffect(() => {
    const onKey = (e) => {
      if (form || e.metaKey || e.ctrlKey || e.altKey) return
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return
      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === 'n' && sections.length > 0) {
        e.preventDefault()
        setForm({ link: null, sectionId: sections[0].id })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [form, sections])

  useEffect(() => {
    if (!removed) return
    const t = setTimeout(() => setRemoved(null), 6000)
    return () => clearTimeout(t)
  }, [removed])

  const q = query.trim().toLowerCase()
  const visible = useMemo(() => {
    if (!q) return sections
    return sections
      .map((s) =>
        s.name.toLowerCase().includes(q)
          ? s
          : { ...s, links: s.links.filter((l) => l.name.toLowerCase().includes(q) || hostOf(l.url).includes(q)) },
      )
      .filter((s) => s.links.length > 0)
  }, [sections, q])

  const closeForm = useCallback(() => setForm(null), [])

  const updateSection = (id, change) =>
    setSections((prev) => prev.map((s) => (s.id === id ? { ...s, ...change(s) } : s)))

  function handleSaveLink(data, sectionId) {
    const { link, sectionId: from } = form
    if (link) {
      updateSection(from, (s) => ({ links: s.links.map((l) => (l.id === link.id ? { ...l, ...data } : l)) }))
      if (sectionId !== from) setSections((prev) => moveLink(prev, link.id, sectionId))
    } else {
      updateSection(sectionId, (s) => ({ links: [...s.links, { id: newId(), ...data }] }))
    }
    setForm(null)
  }

  function handleDeleteLink(section, link) {
    const index = section.links.findIndex((l) => l.id === link.id)
    updateSection(section.id, (s) => ({ links: s.links.filter((l) => l.id !== link.id) }))
    setRemoved({
      name: link.name,
      restore: () => updateSection(section.id, (s) => ({ links: insertAt(s.links, index, link) })),
    })
  }

  function handleDeleteSection(section) {
    const index = sections.findIndex((s) => s.id === section.id)
    setSections((prev) => prev.filter((s) => s.id !== section.id))
    setRemoved({ name: section.name, restore: () => setSections((prev) => insertAt(prev, index, section)) })
  }

  function handleMoveSection(section, step) {
    setSections((prev) => {
      const index = prev.findIndex((s) => s.id === section.id)
      return insertAt(prev.filter((s) => s.id !== section.id), index + step, section)
    })
  }

  function startSection() {
    setQuery('')
    setNamingSection(true)
  }

  return (
    <div className="app">
      <header className={calendar.shown ? 'hero' : 'hero hero-solo'}>
        <Clock />
        {calendar.shown && (
          <Calendar settings={calendar} onChange={(change) => setCalendar((prev) => ({ ...prev, ...change }))} />
        )}
      </header>

      <main className="links">
        <div className="toolbar">
          <input
            ref={searchRef}
            className="search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search links  ( / )"
            aria-label="Search links"
          />
          {!calendar.shown && (
            <button type="button" className="ghost" onClick={() => setCalendar((prev) => ({ ...prev, shown: true }))}>
              Show calendar
            </button>
          )}
          <button type="button" className="primary" onClick={startSection}>Add section</button>
        </div>

        {visible.map((section) => (
          <Section
            key={section.id}
            section={section}
            searching={Boolean(q)}
            isFirst={section.id === sections[0].id}
            isLast={section.id === sections[sections.length - 1].id}
            onAddLink={() => setForm({ link: null, sectionId: section.id })}
            onEditLink={(link) => setForm({ link, sectionId: section.id })}
            onDeleteLink={(link) => handleDeleteLink(section, link)}
            onDropLink={(linkId, beforeId) => setSections((prev) => moveLink(prev, linkId, section.id, beforeId))}
            onRename={(name) => updateSection(section.id, () => ({ name }))}
            onMove={(step) => handleMoveSection(section, step)}
            onDelete={() => handleDeleteSection(section)}
          />
        ))}

        {namingSection && (
          <div className="divider">
            <NameInput
              onDone={(name) => {
                if (name) setSections((prev) => [...prev, { id: newId(), name, links: [] }])
                setNamingSection(false)
              }}
            />
            <span className="divider-line" aria-hidden="true" />
          </div>
        )}

        {q && visible.length === 0 && <p className="empty">Nothing matches “{query}”.</p>}

        {sections.length === 0 && !namingSection && (
          <div className="empty">
            <p>No sections yet. Add one, like Education or Tools, then put links in it.</p>
            <button type="button" className="ghost" onClick={() => setSections(SAMPLE_SECTIONS)}>Restore sample links</button>
          </div>
        )}
      </main>

      {form && (
        <LinkForm initial={form.link} sections={sections} sectionId={form.sectionId} onSave={handleSaveLink} onClose={closeForm} />
      )}

      {removed && (
        <div className="toast" role="status">
          Removed {removed.name}
          <button
            type="button"
            onClick={() => {
              removed.restore()
              setRemoved(null)
            }}
          >
            Undo
          </button>
        </div>
      )}
    </div>
  )
}
