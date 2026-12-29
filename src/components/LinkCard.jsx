import { useState } from 'react'
import LinkIcon from './LinkIcon'
import { LINK_DRAG, hostOf } from '../lib/links'

export default function LinkCard({ link, onEdit, onDelete, onDropLink }) {
  const [over, setOver] = useState(false)
  return (
    <li
      className={over ? 'card drop-before' : 'card'}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData(LINK_DRAG, link.id)
        e.dataTransfer.effectAllowed = 'move'
      }}
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes(LINK_DRAG)) return
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        setOver(false)
        const id = e.dataTransfer.getData(LINK_DRAG)
        if (!id) return
        e.preventDefault()
        e.stopPropagation() // the section would move it to the end
        onDropLink(id, link.id)
      }}
    >
      <a className="card-link" draggable={false} href={link.url} target="_blank" rel="noopener noreferrer" title={`${link.name} (${hostOf(link.url)})`}>
        <span className="tile">
          <LinkIcon link={link} size={26} />
        </span>
        <span className="card-name">{link.name}</span>
      </a>
      <div className="card-actions">
        <button type="button" onClick={() => onEdit(link)} aria-label={`Edit ${link.name}`} title="Edit">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" /></svg>
        </button>
        <button type="button" className="danger" onClick={() => onDelete(link)} aria-label={`Remove ${link.name}`} title="Remove">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </li>
  )
}
