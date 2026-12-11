import { useCallback, useEffect, useState } from 'react'
import {
  AuthExpiredError,
  fetchUpcomingEvents,
  getClientId,
  loadToken,
  setClientId,
  signIn,
  signOut,
} from '../lib/googleCalendar'

const REFRESH_MS = 5 * 60 * 1000
const timeFmt = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

function dayLabel(date) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const diff = Math.round((d - today) / 86_400_000)
  if (diff <= 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })
}

function groupByDay(events) {
  const groups = []
  for (const e of events) {
    const label = dayLabel(e.start < new Date() ? new Date() : e.start)
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.events.push(e)
    else groups.push({ label, events: [e] })
  }
  return groups
}

export default function Agenda() {
  const [clientId, setClientIdState] = useState(getClientId)
  const [draftId, setDraftId] = useState('')
  const [token, setToken] = useState(loadToken)
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async (t) => {
    if (!t) return
    try {
      setEvents(await fetchUpcomingEvents(t))
      setError('')
    } catch (err) {
      if (err instanceof AuthExpiredError) setToken(null)
      setError(err.message)
    }
  }, [])

  useEffect(() => {
    if (!token) return
    let cancelled = false
    const run = () => !cancelled && refresh(token)
    run()
    const id = setInterval(run, REFRESH_MS)
    // Drop the token when it expires so the panel asks to reconnect.
    const expiry = setTimeout(() => setToken(null), Math.max(0, token.expiresAt - Date.now()))
    return () => {
      cancelled = true
      clearInterval(id)
      clearTimeout(expiry)
    }
  }, [token, refresh])

  async function handleConnect() {
    setBusy(true)
    setError('')
    try {
      setToken(await signIn(clientId))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  function handleDisconnect() {
    signOut(token)
    setToken(null)
    setEvents(null)
  }

  function saveClientId(e) {
    e.preventDefault()
    if (!draftId.trim().endsWith('.apps.googleusercontent.com')) {
      setError('That does not look like a Google OAuth client ID')
      return
    }
    setClientId(draftId)
    setClientIdState(draftId.trim())
    setError('')
  }

  let body
  if (!clientId) {
    body = (
      <form className="agenda-setup" onSubmit={saveClientId}>
        <p>Paste your Google OAuth client ID to show your calendar here. The README has the steps.</p>
        <input
          value={draftId}
          onChange={(e) => setDraftId(e.target.value)}
          placeholder="1234-abc.apps.googleusercontent.com"
          aria-label="Google OAuth client ID"
          spellCheck="false"
          autoComplete="off"
        />
        <button type="submit">Save</button>
      </form>
    )
  } else if (!token) {
    body = (
      <div className="agenda-empty">
        <p>{events ? 'Your Google session ended. Reconnect to keep seeing events.' : 'See your next 7 days of events here.'}</p>
        <button type="button" onClick={handleConnect} disabled={busy}>
          {busy ? 'Connecting…' : events ? 'Reconnect Google Calendar' : 'Connect Google Calendar'}
        </button>
      </div>
    )
  } else if (!events) {
    body = <p className="agenda-empty">Loading your events…</p>
  } else if (events.length === 0) {
    body = <p className="agenda-empty">Nothing on your calendar for the next 7 days.</p>
  } else {
    body = (
      <div className="agenda-days">
        {groupByDay(events).map((g) => (
          <section key={g.label}>
            <h3>{g.label}</h3>
            <ul>
              {g.events.map((e) => (
                <li key={e.id}>
                  <a href={e.url} target="_blank" rel="noopener noreferrer">
                    <span className="agenda-time">{e.allDay ? 'All day' : timeFmt.format(e.start)}</span>
                    <span className="agenda-title">{e.title}</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    )
  }

  return (
    <aside className="agenda" aria-label="Upcoming events">
      <div className="agenda-head">
        <h2>Upcoming</h2>
        {token && (
          <button type="button" className="link-button" onClick={handleDisconnect}>
            Disconnect
          </button>
        )}
      </div>
      {body}
      {error && <p className="agenda-error" role="alert">{error}</p>}
    </aside>
  )
}
