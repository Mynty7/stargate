// Google Calendar access from the browser, with no server.
// Uses Google Identity Services (token model) for a short-lived, read-only access token,
// then calls the Calendar REST API directly.

const GIS_SRC = 'https://accounts.google.com/gsi/client'
const SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly'
const TOKEN_KEY = 'stargate.gcal.token'
const CLIENT_ID_KEY = 'stargate.gcal.clientId'

// The client ID is public (it is not a secret). Set it at build time with VITE_GOOGLE_CLIENT_ID,
// or paste it into the panel, which keeps it in this browser.
export function getClientId() {
  const fromBuild = import.meta.env.VITE_GOOGLE_CLIENT_ID
  if (fromBuild) return fromBuild
  try {
    return localStorage.getItem(CLIENT_ID_KEY) || ''
  } catch {
    return ''
  }
}

export function setClientId(id) {
  try {
    localStorage.setItem(CLIENT_ID_KEY, id.trim())
  } catch {
    // ignore
  }
}

export function loadToken() {
  try {
    const t = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null')
    return t && t.expiresAt > Date.now() + 60_000 ? t : null
  } catch {
    return null
  }
}

function saveToken(t) {
  try {
    if (t) localStorage.setItem(TOKEN_KEY, JSON.stringify(t))
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore
  }
}

let gisPromise
function loadGis() {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  gisPromise ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = GIS_SRC
    s.async = true
    s.onload = () => resolve()
    s.onerror = () => {
      gisPromise = undefined
      reject(new Error('Could not load Google sign-in'))
    }
    document.head.appendChild(s)
  })
  return gisPromise
}

// Must be called from a click, because Google opens a popup.
export async function signIn(clientId) {
  await loadGis()
  return new Promise((resolve, reject) => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: SCOPE,
      callback: (res) => {
        if (res.error) return reject(new Error(res.error_description || res.error))
        const token = { accessToken: res.access_token, expiresAt: Date.now() + Number(res.expires_in) * 1000 }
        saveToken(token)
        resolve(token)
      },
      error_callback: (err) => reject(new Error(err?.message || 'Sign-in was cancelled')),
    })
    client.requestAccessToken()
  })
}

export function signOut(token) {
  saveToken(null)
  if (token && window.google?.accounts?.oauth2) window.google.accounts.oauth2.revoke(token.accessToken)
}

export class AuthExpiredError extends Error {}

export async function fetchUpcomingEvents(token, { days = 7, max = 12 } = {}) {
  const now = new Date()
  const until = new Date(now.getTime() + days * 86_400_000)
  const params = new URLSearchParams({
    timeMin: now.toISOString(),
    timeMax: until.toISOString(),
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: String(max),
  })
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`, {
    headers: { Authorization: `Bearer ${token.accessToken}` },
  })
  if (res.status === 401) {
    saveToken(null)
    throw new AuthExpiredError('Your Google session expired')
  }
  if (!res.ok) throw new Error(`Google Calendar answered ${res.status}`)
  const data = await res.json()
  return (data.items || [])
    .filter((e) => e.status !== 'cancelled')
    .map((e) => ({
      id: e.id,
      title: e.summary || '(No title)',
      allDay: Boolean(e.start?.date),
      // All-day dates ("2026-12-11") are local days, so parse them as local midnight.
      start: e.start?.dateTime ? new Date(e.start.dateTime) : localDate(e.start?.date),
      end: e.end?.dateTime ? new Date(e.end.dateTime) : localDate(e.end?.date),
      url: e.htmlLink,
      location: e.location || '',
    }))
}

function localDate(ymd) {
  const [y, m, d] = (ymd || '').split('-').map(Number)
  return new Date(y, m - 1, d)
}
