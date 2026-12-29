import { useState } from 'react'
import { iconCandidates } from '../lib/links'

export default function LinkIcon({ link, size = 40 }) {
  const candidates = iconCandidates(link)
  const key = candidates.join('|')
  // Which candidate we're on. Resets when the link's URL or custom icon changes.
  const [failed, setFailed] = useState({ key, index: 0 })
  const index = failed.key === key ? failed.index : 0
  const [loadedSrc, setLoadedSrc] = useState('')

  const src = candidates[index]
  const letter = (link.name || '?').trim().charAt(0).toUpperCase()

  return (
    <span className="icon" style={{ width: size, height: size }}>
      {/* Letter shows until an icon loads, and stays if none does. */}
      {loadedSrc !== src && <span className="icon-letter" aria-hidden="true">{letter}</span>}
      {src && (
        <img
          key={src}
          src={src}
          alt=""
          draggable={false}
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          hidden={loadedSrc !== src}
          onLoad={(e) => e.currentTarget.naturalWidth > 1 && setLoadedSrc(src)}
          onError={() => setFailed({ key, index: index + 1 })}
        />
      )}
    </span>
  )
}
