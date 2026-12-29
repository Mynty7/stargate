// Google Calendar shown with Google's own embed page. No API key or client ID is needed:
// Google shows a private calendar only to a browser signed in to an account that can see it.

const STORAGE_KEY = 'stargate.calendar.v1'
const DEFAULTS = { shown: true, ids: [], view: 'AGENDA' }

export const VIEWS = [
  { value: 'AGENDA', label: 'Schedule' },
  { value: 'WEEK', label: 'Week' },
  { value: 'MONTH', label: 'Month' },
]

export function loadCalendar() {
  try {
    // Left over from the earlier Google sign-in version.
    localStorage.removeItem('stargate.gcal.token')
    localStorage.removeItem('stargate.gcal.clientId')
    const saved = { ...DEFAULTS, ...JSON.parse(localStorage.getItem(STORAGE_KEY)) }
    return Array.isArray(saved.ids) ? saved : DEFAULTS
  } catch {
    return DEFAULTS
  }
}

export function saveCalendar(settings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage blocked. The setting lasts for this visit.
  }
}

// Accepts an email address, a calendar ID, or the embed link or code from Google Calendar settings.
// Returns the calendar IDs, or an empty array if nothing usable was found.
export function parseCalendarInput(input) {
  const value = input.trim()
  if (/^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(value) && !value.includes('://')) return [value]
  const url = value.match(/https:\/\/calendar\.google\.com\/calendar\/[^\s"'<>]+/)?.[0]
  if (!url) return []
  return new URL(url.replaceAll('&amp;', '&')).searchParams.getAll('src')
}

export function embedUrl({ ids, view }) {
  const params = new URLSearchParams({
    mode: view,
    ctz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    showTitle: '0',
    showPrint: '0',
    showTabs: '0',
    showCalendars: '0',
    showTz: '0',
  })
  for (const id of ids) params.append('src', id)
  return `https://calendar.google.com/calendar/embed?${params}`
}
