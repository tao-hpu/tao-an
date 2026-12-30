'use client'

import { useEffect, useState, type ReactNode } from 'react'
import Player, { type Album } from './Player'
import { desktopRoom } from './arrival'

export default function MusicEntry({ album, children }: { album: Album; children: ReactNode }) {
  const [desktop, setDesktop] = useState(false)
  useEffect(() => {
    // Keep one player mounted if the listener makes the window narrower during playback.
    setDesktop(matchMedia(desktopRoom).matches && new URLSearchParams(location.search).get('view') !== 'albums')
  }, [])
  return desktop ? <Player album={album} initialRoom /> : children
}
