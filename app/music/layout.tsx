import type { Metadata, Viewport } from 'next'
import './music.css'
import './room.css'
import { desktopRoom } from './arrival'

export const metadata: Metadata = {
  title: { default: 'TAO HAI', template: '%s · TAO HAI' },
  authors: [{ name: 'TAO HAI' }],
  keywords: ['TAO HAI', 'PERFECTLY INNOCENT', 'RADIO EDIT', 'SHE DID THE REST', 'A LITTLE LOUDER', 'WHERE’S YOUR FRIEND?', 'TABLE FOR THREE', 'OFF THE RECORD', 'EXACTLY MY TYPE', 'OUT BACK', 'SAVE ME THIS DANCE', 'electronic music'],
  icons: { icon: '/music-art/thumb.webp' },
}

export const viewport: Viewport = { themeColor: '#faf9f6' }

// The static export cannot tell a direct album link from a room request.
// Decide before the shelf paints, even if the player bundle is still in flight.
const checkIn = `
(() => {
  const view = new URLSearchParams(location.search).get('view')
  const entry = ['/music', '/music/', '/music.html', '/music/index.html'].includes(location.pathname)
  if (!(view === 'th01' || (entry && view !== 'albums'))) return
  const desktop = matchMedia('${desktopRoom}')
  if (!desktop.matches) return
  const sign = document.getElementById('room-arrival')
  sign.setAttribute('data-waiting', '')
  const cancel = () => {
    if (sign.hasAttribute('data-waiting')) {
      sign.setAttribute('data-expired', '')
      sign.dispatchEvent(new Event('roomabort'))
      sign.removeAttribute('data-waiting')
    }
    desktop.removeEventListener('change', cancel)
  }
  desktop.addEventListener('change', cancel, { once: true })
  setTimeout(cancel, 25000)
})()`

export default function MusicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tao-music" id="top">
      <div id="room-arrival" role="status" lang="en" suppressHydrationWarning>
        <svg viewBox="0 0 112 72" width="94" height="60" fill="currentColor" aria-hidden="true">
          <path d="M18 41a38 38 0 0 1 76 0Z" />
          <path d="M0 46h112v4H0z" />
          <path d="M12 55h88v4H12z" />
          <path d="M28 64h56v4H28z" />
        </svg>
        <span>Motel 419</span>
        <div className="checkin-status"><small>Checking in</small><output aria-live="off">0%</output></div>
        <div role="progressbar" aria-label="Loading Motel 419" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0} />
        <a href="/music/perfectly-innocent">Open album instead</a>
      </div>
      <script dangerouslySetInnerHTML={{ __html: checkIn }} />
      {children}
    </div>
  )
}
