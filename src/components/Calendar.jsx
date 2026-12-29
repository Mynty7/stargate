import { useState } from 'react'
import { VIEWS, embedUrl, parseCalendarInput } from '../lib/calendar'

export default function Calendar({ settings, onChange }) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const ready = settings.ids.length > 0

  function handleSubmit(e) {
    e.preventDefault()
    const ids = parseCalendarInput(draft)
    if (ids.length === 0) return setError('Enter your Gmail address, or the embed code from Google Calendar settings')
    setError('')
    setDraft('')
    onChange({ ids })
  }

  return (
    <aside className="calendar" aria-label="Calendar">
      <div className="calendar-head">
        <h2>Calendar</h2>
        {ready && (
          <>
            <select value={settings.view} onChange={(e) => onChange({ view: e.target.value })} aria-label="Calendar view">
              {VIEWS.map((v) => (
                <option key={v.value} value={v.value}>{v.label}</option>
              ))}
            </select>
            <button type="button" onClick={() => onChange({ ids: [] })}>Change</button>
          </>
        )}
        <button type="button" onClick={() => onChange({ shown: false })}>Hide</button>
      </div>

      {ready ? (
        <>
          <iframe key={embedUrl(settings)} src={embedUrl(settings)} title="Google Calendar" />
          <p className="calendar-help">
            Empty or asking you to sign in? Sign in to Google in this browser and allow third-party cookies for this page, or{' '}
            <a href="https://calendar.google.com/" target="_blank" rel="noopener noreferrer">open Google Calendar</a>.
          </p>
        </>
      ) : (
        <form className="calendar-setup" onSubmit={handleSubmit}>
          <label htmlFor="calendar-id">Your Gmail address</label>
          <div className="calendar-row">
            <input
              id="calendar-id"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value)
                setError('')
              }}
              placeholder="you@gmail.com"
              autoComplete="email"
              spellCheck="false"
            />
            <button type="submit" className="primary">Show calendar</button>
          </div>
          {error && <p className="error" role="alert">{error}</p>}
          <p>
            Use the Google account this browser is signed in to. The address is saved only in this browser, and your calendar stays private.
          </p>
        </form>
      )}
    </aside>
  )
}
