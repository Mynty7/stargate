import { useEffect, useState } from 'react'

// The current time, updated on each second boundary so the display never lags.
export function useNow() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer
    const schedule = () => {
      timer = setTimeout(() => {
        setNow(new Date())
        schedule()
      }, 1000 - (Date.now() % 1000))
    }
    schedule()
    return () => clearTimeout(timer)
  }, [])
  return now
}
