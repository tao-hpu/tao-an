'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Album } from './Player'
import { revealRoom } from './arrival'
import type { mount, Playback } from './vinylScene'
import type { RoomActions } from './listeningRoom'

type Viewer = ReturnType<typeof mount>
type Props = Omit<Playback, 'open'> & {
  album: Album; children: ReactNode; pause: () => void
  actions: RoomActions; onReady: (ready:boolean) => void
}

function load(url: string) {
  const image = new Image()
  image.src = url
  return image.decode().then(() => image)
}

export default function VinylViewer({ album, index, turning, still, inCut, half, pause, children, room, cameraMode, actions, onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<Viewer | null>(null)
  const [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false)
  const controls = useRef(actions)
  const state = useRef({ index, turning, still, inCut, half, open, room, cameraMode })
  useEffect(() => {
    controls.current = actions
    if (room && (still || !turning)) scene.current?.update(state.current)
  }, [actions, still, room, turning])
  useEffect(() => { onReady(ready) }, [ready, onReady])
  useEffect(() => {
    if (turning) setOpen(true)
  }, [index, turning])
  useEffect(() => {
    state.current = { index, turning, still, inCut, half, open, room, cameraMode }
    scene.current?.update(state.current)
  }, [index, turning, still, inCut, half, open, room, cameraMode])

  useEffect(() => {
    const surface = canvas.current!
    let disposed = false
    function fallback() {
      scene.current?.destroy()
      scene.current = null
      setReady(false)
      revealRoom()
    }
    async function start() {
      if (!window.WebGL2RenderingContext || !surface.getContext('webgl2', { alpha: true, antialias: true })) return fallback()
      const [module, images] = await Promise.all([
        import('./vinylScene'),
        Promise.all([album.cover, ...album.tracks.map(song => song.label ?? song.cover)].map(load)),
      ])
      if (disposed || document.getElementById('room-arrival')?.hasAttribute('data-expired')) return
      scene.current = module.mount(surface, album, images, state.current, controls)
      setReady(true)
    }
    surface.addEventListener('webglcontextlost', fallback)
    start().catch(() => { if (!disposed) fallback() })
    return () => {
      disposed = true
      surface.removeEventListener('webglcontextlost', fallback)
      scene.current?.destroy()
      scene.current = null
    }
  }, [album])

  return (
    <div className={'vinyl-viewer' + (ready ? ' modeled' : '')}>
      <div className="vinyl-fallback" aria-hidden={ready}>{children}</div>
      <canvas ref={canvas} className="vinyl-canvas" tabIndex={ready ? 0 : -1} hidden={!ready}
        aria-label={room ? 'Motel 419. Space to play, left and right to seek, Enter to open album.' : album.title + ' on vinyl. ' + album.alt + ' Use arrow keys to turn, Enter to flip, Home to reset.'} />
      {ready && !room && <div className="vinyl-tools" role="group" aria-label="Record view">
        {!still && <span className="turn-hint">
          <svg width="21" height="16" viewBox="0 0 24 18" aria-hidden="true">
            <path d="M6 13C-2 11 0 5 12 5s14 6 6 8M9 13h6m-3-3 3 3-3 3" />
          </svg>Drag to turn
        </span>}
        <button onClick={() => { if (open) pause(); setOpen(!open) }}
          title={open ? 'Pause and put the record back' : 'Slide the record out without playing'}>
          <svg width="19" height="18" viewBox="0 0 22 20" aria-hidden="true">
            <path d="M2 3h11v14H2zM15 4a6 6 0 0 1 0 12m0-9a3 3 0 0 1 0 6" />
          </svg>{open ? 'Put back' : 'Slide out'}
        </button>
        <button onClick={() => scene.current?.flip()}>
          <svg width="19" height="18" viewBox="0 0 22 20" aria-hidden="true">
            <path d="M11 2v16M7 5 2 7v6l5 2zm8 0 5 2v6l-5 2z" />
          </svg>Flip
        </button>
        <button aria-label="Reset view" title="Reset view" onClick={() => scene.current?.reset()}>
          <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 3v5h5M3 8a7 7 0 1 1 .6 6" />
          </svg>
        </button>
      </div>}
    </div>
  )
}
