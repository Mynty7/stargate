import LinkIcon from './LinkIcon'
import { hostOf } from '../lib/links'

export default function LinkCard({ link, onEdit, onDelete }) {
  return (
    <li className="card">
      <a className="card-link" href={link.url} target="_blank" rel="noopener noreferrer" title={hostOf(link.url)}>
        <span className="tile">
          <LinkIcon link={link} size={56} />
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
