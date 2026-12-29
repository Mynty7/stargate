// Everything about link data: sections, defaults, storage, URL and icon helpers.
// Shape: [{ id, name, links: [{ id, name, url, icon }] }]

import { brandIcon } from './brandIcons'

const STORAGE_KEY = 'stargate.sections.v2'
const OLD_LINKS_KEY = 'stargate.links.v1' // the flat list from before sections existed

// Drag-and-drop data type, so other dragged things (files, text) are ignored.
export const LINK_DRAG = 'application/x-stargate-link'

export const SAMPLE_SECTIONS = [
  {
    id: 'sample-tools',
    name: 'Tools',
    links: [
      { id: 'sample-github', name: 'GitHub', url: 'https://github.com', icon: '' },
      { id: 'sample-obsidian', name: 'Obsidian', url: 'https://obsidian.md', icon: '' },
    ],
  },
  {
    id: 'sample-hosting',
    name: 'Hosting',
    links: [
      { id: 'sample-netlify', name: 'Netlify', url: 'https://app.netlify.com', icon: '' },
      { id: 'sample-render', name: 'Render', url: 'https://dashboard.render.com', icon: '' },
      { id: 'sample-vercel', name: 'Vercel', url: 'https://vercel.com/dashboard', icon: '' },
    ],
  },
]

function readArray(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key))
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function loadSections() {
  const saved = readArray(STORAGE_KEY)
  if (saved) return saved
  // First visit since sections were added: keep every existing link, in one section.
  // The old list is left in storage as a backup.
  const old = readArray(OLD_LINKS_KEY)
  if (old?.length) return [{ id: newId(), name: 'My links', links: old }]
  return SAMPLE_SECTIONS
}

export function saveSections(sections) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sections))
  } catch {
    // Storage can be full or blocked (private mode). The app still works for this visit.
  }
}

export function insertAt(list, index, item) {
  const next = [...list]
  next.splice(Math.min(index, next.length), 0, item)
  return next
}

// Moves a link to a section: before `beforeId`, or to the end when that is not given.
export function moveLink(sections, linkId, toSectionId, beforeId) {
  if (linkId === beforeId) return sections
  const link = sections.flatMap((s) => s.links).find((l) => l.id === linkId)
  if (!link || !sections.some((s) => s.id === toSectionId)) return sections
  return sections.map((s) => {
    const links = s.links.filter((l) => l.id !== linkId)
    if (s.id !== toSectionId) return links.length === s.links.length ? s : { ...s, links }
    const at = links.findIndex((l) => l.id === beforeId)
    return { ...s, links: insertAt(links, at < 0 ? links.length : at, link) }
  })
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

// App links have no website in them, so these say which site's icon to use.
const APP_HOSTS = {
  'claude:': 'claude.ai',
  'discord:': 'discord.com',
  'figma:': 'figma.com',
  'msteams:': 'teams.microsoft.com',
  'notion:': 'notion.so',
  'obsidian:': 'obsidian.md',
  'slack:': 'slack.com',
  'spotify:': 'spotify.com',
  'steam:': 'steampowered.com',
  'tg:': 'telegram.org',
  'vscode:': 'code.visualstudio.com',
  'whatsapp:': 'whatsapp.com',
  'zoommtg:': 'zoom.us',
  'zotero:': 'zotero.org',
}

// Icons to try in order. The card falls back to a letter if all fail.
export function iconCandidates(link) {
  const list = []
  if (link.icon) list.push(link.icon)
  try {
    const { protocol, hostname } = new URL(link.url)
    const host = protocol.startsWith('http') ? hostname : APP_HOSTS[protocol]
    if (host) {
      list.push(`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=128`)
      list.push(`https://${host}/favicon.ico`)
      const brand = brandIcon(host)
      if (brand) list.push(brand)
    }
  } catch {
    // Not a full address yet (while typing in the form).
  }
  return list
}
