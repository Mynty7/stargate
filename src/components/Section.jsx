import { useState } from 'react'
import LinkCard from './LinkCard'
import NameInput from './NameInput'
import { LINK_DRAG } from '../lib/links'

export default function Section({ section, searching, isFirst, isLast, onAddLink, onEditLink, onDeleteLink, onDropLink, onRename, onMove, onDelete }) {
  const [renaming, setRenaming] = useState(false)
  const [over, setOver] = useState(false)

  return (
    <section
      className={over ? 'section drop-into' : 'section'}
      aria-label={section.name}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(LINK_DRAG)) return
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget) && setOver(false)}
      onDropCapture={() => setOver(false)}
      onDrop={(e) => {
        const id = e.dataTransfer.getData(LINK_DRAG)
        if (!id) return
        e.preventDefault()
        onDropLink(id)
      }}
    >
      <div className="divider">
        {renaming ? (
          <NameInput
            initial={section.name}
            onDone={(name) => {
              if (name) onRename(name)
              setRenaming(false)
            }}
          />
        ) : (
          <h2>
            <button type="button" className="rename" onClick={() => setRenaming(true)} title="Click to rename">{section.name}</button>
          </h2>
        )}
        <span className="divider-line" aria-hidden="true" />
        {!searching && !renaming && (
          <div className="section-actions">
            <button type="button" className="square" onClick={() => onMove(-1)} disabled={isFirst} aria-label={`Move ${section.name} up`} title="Move up">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" /></svg>
            </button>
            <button type="button" className="square" onClick={() => onMove(1)} disabled={isLast} aria-label={`Move ${section.name} down`} title="Move down">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </button>
            <button type="button" className="square danger" onClick={onDelete} aria-label={`Remove section ${section.name}`} title="Remove section">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        )}
      </div>

      <ul className="grid">
        {section.links.map((link) => (
          <LinkCard key={link.id} link={link} onEdit={onEditLink} onDelete={onDeleteLink} onDropLink={onDropLink} />
        ))}
        {!searching && (
          <li>
            <button type="button" className="add-tile" onClick={onAddLink} aria-label={`Add a link to ${section.name}`}>
              <span className="tile"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg></span>
              <span className="card-name">Add link</span>
            </button>
          </li>
        )}
      </ul>
    </section>
  )
}
