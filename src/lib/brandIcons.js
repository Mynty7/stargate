// Built-in icons for common sites. Used when a site's own icon cannot be loaded.
import {
  siAnthropic, siCanvas, siClaude, siCloudflare, siCoursera, siDiscord, siDropbox, siFacebook, siFigma, siGithub, siGitlab,
  siGmail, siGoogle, siGooglecalendar, siGoogleclassroom, siGoogledocs, siGoogledrive, siGooglegemini, siGooglescholar,
  siInstagram, siNetflix, siNetlify, siNotion, siObsidian, siOverleaf, siReddit, siRender, siSpotify, siStackoverflow,
  siSteam, siSupabase, siTelegram, siTiktok, siTrello, siTwitch, siVercel, siWhatsapp, siWikipedia, siX, siYoutube, siZoom, siZotero,
} from 'simple-icons'

// A link matches the most specific host first: docs.google.com, then google.com.
const BY_HOST = {
  'anthropic.com': siAnthropic,
  'calendar.google.com': siGooglecalendar,
  'claude.ai': siClaude,
  'classroom.google.com': siGoogleclassroom,
  'cloudflare.com': siCloudflare,
  'coursera.org': siCoursera,
  'discord.com': siDiscord,
  'docs.google.com': siGoogledocs,
  'drive.google.com': siGoogledrive,
  'dropbox.com': siDropbox,
  'facebook.com': siFacebook,
  'figma.com': siFigma,
  'gemini.google.com': siGooglegemini,
  'github.com': siGithub,
  'gitlab.com': siGitlab,
  'google.com': siGoogle,
  'instagram.com': siInstagram,
  'instructure.com': siCanvas,
  'mail.google.com': siGmail,
  'netflix.com': siNetflix,
  'netlify.com': siNetlify,
  'notion.so': siNotion,
  'obsidian.md': siObsidian,
  'overleaf.com': siOverleaf,
  'reddit.com': siReddit,
  'render.com': siRender,
  'scholar.google.com': siGooglescholar,
  'spotify.com': siSpotify,
  'stackoverflow.com': siStackoverflow,
  'steampowered.com': siSteam,
  'supabase.com': siSupabase,
  'telegram.org': siTelegram,
  'tiktok.com': siTiktok,
  'trello.com': siTrello,
  'twitch.tv': siTwitch,
  'vercel.com': siVercel,
  'whatsapp.com': siWhatsapp,
  'wikipedia.org': siWikipedia,
  'x.com': siX,
  'youtube.com': siYoutube,
  'zoom.us': siZoom,
  'zotero.org': siZotero,
}

export function brandIcon(host) {
  const parts = host.split('.')
  for (let i = 0; i < parts.length - 1; i++) {
    const domain = parts.slice(i).join('.')
    if (!Object.hasOwn(BY_HOST, domain)) continue
    const { path, hex } = BY_HOST[domain]
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#${hex}"><path d="${path}"/></svg>`
    return `data:image/svg+xml,${encodeURIComponent(svg)}`
  }
  return ''
}
