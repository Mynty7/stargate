import { useEffect, useRef, useState } from 'react'
import LinkIcon from './LinkIcon'
import { guessName, normalizeUrl } from '../lib/links'

// Modal for adding or editing a link. `initial` is null when adding.
export default function LinkForm({ initial, sections, sectionId: startSection, onSave, onClose }) {
  const [url, setUrl] = useState(initial?.url ?? '')
  const [name, setName] = useState(initial?.name ?? '')
  const [icon, setIcon] = useState(initial?.icon ?? '')
  const [sectionId, setSectionId] = useState(startSection)
  const [nameTouched, setNameTouched] = useState(Boolean(initial))
  const [error, setError] = useState('')
  const firstField = useRef(null)

  useEffect(() => {
    firstField.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const normalized = normalizeUrl(url)
  const iconUrl = icon.trim() ? normalizeUrl(icon) : ''
  const preview = { name: name || (normalized ? guessName(normalized) : '?'), url: normalized ?? '', icon: iconUrl || '' }

  function handleUrlChange(value) {
    setUrl(value)
    setError('')
    if (!nameTouched) {
      const n = normalizeUrl(value)
      setName(n ? guessName(n) : '')
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!normalized) return setError('Enter a web address, like github.com')
    if (icon.trim() && !iconUrl) return setError('The icon address does not look like a URL')
    onSave({ url: normalized, name: name.trim() || guessName(normalized), icon: iconUrl || '' }, sectionId)
  }

  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="dialog" onSubmit={handleSubmit} role="dialog" aria-modal="true" aria-labelledby="form-title">
        <div className="dialog-head">
          <LinkIcon link={preview} size={36} />
          <h2 id="form-title">{initial ? 'Edit link' : 'Add a link'}</h2>
        </div>

        <label>
          Web address or app link
          <input
            ref={firstField}
            value={url}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="github.com or obsidian://open"
            autoComplete="off"
            spellCheck="false"
          />
        </label>

        <label>
          Name
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setNameTouched(true)
            }}
            placeholder="GitHub"
            autoComplete="off"
          />
        </label>

        <label>
          Section
          <select value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
            {sections.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </label>

        <label>
          <span>Custom icon URL <span className="optional">optional</span></span>
          <input
            value={icon}
            onChange={(e) => {
              setIcon(e.target.value)
              setError('')
            }}
            placeholder="Leave empty to use the site's own icon"
            inputMode="url"
            autoComplete="off"
            spellCheck="false"
          />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <div className="dialog-actions">
          <button type="button" className="ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary">{initial ? 'Save changes' : 'Add link'}</button>
        </div>
      </form>
    </div>
  )
}
