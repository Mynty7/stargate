// Everything about link data: defaults, storage, URL and icon helpers.

const STORAGE_KEY = 'stargate.links.v1'

export const SAMPLE_LINKS = [
  { id: 'sample-github', name: 'GitHub', url: 'https://github.com', icon: '' },
  { id: 'sample-netlify', name: 'Netlify', url: 'https://app.netlify.com', icon: '' },
  { id: 'sample-render', name: 'Render', url: 'https://dashboard.render.com', icon: '' },
  { id: 'sample-vercel', name: 'Vercel', url: 'https://vercel.com/dashboard', icon: '' },
  { id: 'sample-obsidian', name: 'Obsidian', url: 'https://obsidian.md', icon: '' },
]

export function loadLinks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return SAMPLE_LINKS
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : SAMPLE_LINKS
  } catch {
    return SAMPLE_LINKS
  }
}

export function saveLinks(links) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(links))
  } catch {
    // Storage can be full or blocked (private mode). The app still works for this visit.
  }
}

export function newId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`
}

// Accepts "github.com" or "https://github.com/x" and returns a full URL, or null if invalid.
export function normalizeUrl(input) {
  const value = input.trim()
  if (!value) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(withScheme)
    if ((url.protocol === 'http:' || url.protocol === 'https:') && !url.hostname.includes('.')) return null
    return url.href
  } catch {
    return null
  }
}

export function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

// Name suggestion from a URL: "app.netlify.com" -> "Netlify".
export function guessName(url) {
  const parts = hostOf(url).split('.')
  const core = parts.length > 1 ? parts[parts.length - 2] : parts[0]
  return core ? core.charAt(0).toUpperCase() + core.slice(1) : ''
}

// Icons to try in order. The card falls back to a letter tile if all fail.
export function iconCandidates(link) {
  const list = []
  if (link.icon) list.push(link.icon)
  try {
    const { hostname, origin } = new URL(link.url)
    if (hostname) {
      list.push(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(hostname)}&sz=128`)
      list.push(`${origin}/favicon.ico`)
    }
  } catch {
    // Non-web links (e.g. obsidian://) get the letter tile.
  }
  return list
}
