'use client'

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Album } from './Player'
import { startArrival } from './arrival'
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
  useEffect(() => {
    if (turning) setOpen(true)
  }, [index, turning])
  // Commit the room mode before ResizeObserver allocates a full-screen album buffer.
  useLayoutEffect(() => {
    state.current = { index, turning, still, inCut, half, open, room, cameraMode }
    scene.current?.update(state.current)
  }, [index, turning, still, inCut, half, open, room, cameraMode])

  useEffect(() => {
    const surface = canvas.current!
    let disposed = false
    const sign = document.getElementById('room-arrival')
    const sources = [album.cover, ...album.tracks.map(song => song.label ?? song.print ?? song.cover)]
    const arrival = startArrival(sources.length)
    function fallback() {
      if (disposed) return
      disposed = true
      const view = scene.current
      scene.current = null
      setReady(false)
      onReady(false)
      arrival.close()
      view?.destroy()
    }
    async function start() {
      if (sign?.hasAttribute('data-expired') || !window.WebGL2RenderingContext ||
          !surface.getContext('webgl2', { alpha: true, antialias: true })) return fallback()
      arrival.step('Loading player')
      let engine = false
      let decoded = 0
      const progress = () => {
        if (!disposed) arrival.step(!engine ? 'Loading 3D' : decoded < sources.length ? 'Loading artwork' : 'Preparing vinyl')
      }
      const [module, images] = await Promise.all([
        import('./vinylScene').then(module => { engine = true; progress(); return module }),
        Promise.all(sources.map(async url => {
          const image = await load(url)
          decoded++
          progress()
          return image
        })),
      ])
      if (disposed) return
      scene.current = module.mount(surface, album, images, state.current, controls, arrival, fallback)
      arrival.step('Building room')
      setReady(true)
      onReady(true)
    }
    sign?.addEventListener('roomabort', fallback)
    surface.addEventListener('webglcontextlost', fallback)
    start().catch(fallback)
    return () => {
      disposed = true
      sign?.removeEventListener('roomabort', fallback)
      surface.removeEventListener('webglcontextlost', fallback)
      scene.current?.destroy()
      scene.current = null
    }
  }, [album, onReady])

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
