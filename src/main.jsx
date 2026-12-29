import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Remove Google Calendar data saved by earlier versions, which included a sign-in token.
try {
  for (const key of ['stargate.gcal.token', 'stargate.gcal.clientId', 'stargate.calendar.v1']) localStorage.removeItem(key)
} catch {
  // Storage blocked, so nothing was saved.
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
