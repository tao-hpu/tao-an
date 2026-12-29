import type { Metadata, Viewport } from 'next'
import './music.css'

export const metadata: Metadata = {
  title: { default: 'TAO HAI', template: '%s · TAO HAI' },
  authors: [{ name: 'TAO HAI' }],
  keywords: ['TAO HAI', 'PERFECTLY INNOCENT', 'RADIO EDIT', 'SHE DID THE REST', 'A LITTLE LOUDER', 'electronic music'],
  icons: { icon: '/music-art/thumb.webp' },
}

export const viewport: Viewport = { themeColor: '#faf9f6' }

export default function MusicLayout({ children }: { children: React.ReactNode }) {
  return <div className="tao-music" id="top">{children}</div>
}
