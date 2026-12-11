import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initialProgress } from './core/progress'
import { localStorageAdapter } from './core/storage'
import { loadPack } from './packs'

const render = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

// Load the language being learned before the first render, so the first screen doesn't flash a loader (F19).
// If it fails, the app renders anyway and shows its can't-load message.
const start = (localStorageAdapter.load() ?? initialProgress()).settings.activeLang
loadPack(start).then(render, render)

// Offline support (F12): the service worker exists only in production builds.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}
