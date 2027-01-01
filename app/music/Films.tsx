'use client'

import { useEffect, useRef, useState } from 'react'
import type { Album } from './Player'
import './films.css'

export type Film = {
  poster: string
  duration: string
  youtubeId: string
  bvid?: string
}

type Source = 'Bilibili' | 'YouTube'
type Screen = 'chapters' | number
const preference = 'motel419:film-source'

function preferredSource(): Source {
  try {
    if (sessionStorage.getItem(preference) === 'Bilibili') return 'Bilibili'
  } catch { /* Storage may be disabled. */ }
  return 'YouTube'
}

function Play() {
  return <svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="currentColor">
    <path d="M3 1.5 15 8 3 14.5Z" />
  </svg>
}

function Projection({ film, title }: { film: Film; title: string }) {
  const [source, setSource] = useState<Source>(() => film.bvid ? preferredSource() : 'YouTube')
  const frame = useRef<HTMLIFrameElement>(null)
  const started = useRef<number | null>(null)
  const [cue, setCue] = useState<{ time: number; revision: number } | null>(null)
  const bilibili = source === 'Bilibili'
  const autoplay = cue ? 0 : 1
  const src = bilibili
    ? 'https://player.bilibili.com/player.html?bvid=' + film.bvid + '&danmaku=0&autoplay=' + autoplay + '&t=' + (cue?.time ?? 0)
    : 'https://www.youtube-nocookie.com/embed/' + film.youtubeId + '?playsinline=1&rel=0&enablejsapi=1&autoplay=' + autoplay +
      '&origin=' + encodeURIComponent(window.location.origin)
  const link = bilibili
    ? 'https://www.bilibili.com/video/' + film.bvid + '/'
    : 'https://www.youtube.com/watch?v=' + film.youtubeId
  function pauseForLink() {
    const player = frame.current
    if (!player) return
    if (!bilibili && started.current !== null) {
      player.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
        new URL(player.src).origin)
      return
    }
    // Bilibili exposes a start time but no pause command or playhead.
    // Re-cue without autoplay. A click before either player loads also cancels autoplay.
    const elapsed = started.current === null ? 0 : Math.floor((performance.now() - started.current) / 1000)
    const [minutes, seconds] = film.duration.split(':').map(Number)
    const time = Math.min((cue?.time ?? 0) + elapsed, minutes * 60 + seconds - 1)
    started.current = null
    setCue({ time, revision: (cue?.revision ?? 0) + 1 })
  }

  function change(next: Source) {
    if (next === source) return
    started.current = null
    setCue(null)
    setSource(next)
    try { sessionStorage.setItem(preference, next) } catch { /* Keep the switch usable in private mode. */ }
  }
  return <>
    <div className="film-screen" style={{ backgroundImage: 'url(' + film.poster + ')' }}>
      <iframe key={source + (cue?.revision ?? 0)} ref={frame} src={src}
        onLoad={() => { if (!bilibili || !cue) started.current = performance.now() }}
        onFocus={() => { if (bilibili && cue) started.current ??= performance.now() }}
        title={title + ' · Official music video on ' + source}
        allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin" />
    </div>
    <div className="film-sources">
      {film.bvid && <div role="group" aria-label="Video source">
        {(['YouTube', 'Bilibili'] as const).map(name =>
          <button key={name} aria-pressed={name === source} onClick={() => change(name)}>{name}</button>)}
      </div>}
      <a href={link} target="_blank" rel="noopener noreferrer" onClick={pauseForLink}
        onAuxClick={event => { if (event.button === 1) pauseForLink() }}>Open on {source} ↗</a>
    </div>
  </>
}

function chapter(n: number) {
  return String(n + 1).padStart(2, '0')
}

function Poster({ track, watch }: { track: Album['tracks'][number]; watch: () => void }) {
  if (!track.film) return null
  return <button className="film-print" aria-label={'Watch ' + track.title} aria-haspopup="dialog" onClick={watch}>
    <img src={track.film.poster} alt="" loading="lazy" width="1280" height="720" />
    <span><Play /> Watch official MV <time>{track.film.duration}</time></span>
  </button>
}

function FilmDialog({ album, screen, open, dismiss }: {
  album: Album; screen: Screen; open: (screen: Screen) => void; dismiss: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = ref.current!
    node.showModal()
    return () => node.close()
  }, [])
  useEffect(() => {
    ref.current!.scrollTop = 0
    heading.current?.focus({ preventScroll: true })
  }, [screen])
  const track = screen === 'chapters' ? undefined : album.tracks[screen]
  const feature = album.tracks.findIndex(t => t.film)
  const featured = album.tracks[feature]
  return (
    <dialog ref={ref} className="film-dialog" aria-labelledby="film-heading" lang="en"
      onCancel={dismiss} onClick={e => { if (e.target === e.currentTarget) dismiss() }}>
      <div className="film-program">
        <div className="film-top">
          <div id="film-heading" ref={heading} tabIndex={-1}>
            <small className="mono">{screen === 'chapters' ? 'Films' : 'Motel 419  /  Chapter ' + chapter(screen)}</small>
            <h2>{track?.title ?? 'MOTEL 419'}</h2>
          </div>
          {track && <button className="film-back" onClick={() => open('chapters')}>All chapters</button>}
          <button className="film-close" aria-label="Close films" onClick={dismiss}>×</button>
        </div>
        {track?.film ? <Projection film={track.film} title={track.title} /> :
          <div className="film-contents">
            <div>
              <Poster track={featured} watch={() => open(feature)} />
              <p className="film-line">{featured.tagline}</p>
            </div>
            <ol aria-label="Film chapters">
              {album.tracks.map((song, i) => <li key={song.slug}>
                <button disabled={!song.film} onClick={() => open(i)}>
                  <span className="mono">{chapter(i)}</span>{song.title}
                  {song.film && <Play />}
                </button>
              </li>)}
            </ol>
          </div>}
      </div>
    </dialog>
  )
}

export function useFilms(album: Album, pause?: () => void) {
  const [screen, setScreen] = useState<Screen | null>(null)
  function open(next: Screen) {
    if (next !== 'chapters') {
      if (!album.tracks[next]?.film) return
      pause?.()
    }
    setScreen(next)
  }
  return {
    open,
    active: screen !== null,
    dialog: screen !== null && <FilmDialog album={album} screen={screen} open={open} dismiss={() => setScreen(null)} />,
  }
}

export function WatchFilm({ title, film, watch }: { title: string; film: Film; watch: () => void }) {
  return <button className="film-ticket" aria-haspopup="dialog" onClick={watch}>
    <img src={film.poster} alt="" width="112" height="63" />
    <span><strong>{title}</strong><span><Play /> Watch official MV</span></span>
    <time className="mono">{film.duration}</time>
  </button>
}

export function FilmShelf({ album }: { album: Album }) {
  const films = useFilms(album)
  const index = album.tracks.findIndex(t => t.film)
  const track = album.tracks[index]
  if (!track?.film) return null
  return <section className="film-shelf" aria-label="Films">
    <div className="shelf-heading flex">
      <h2>Films</h2>
      <button aria-haspopup="dialog" onClick={() => films.open('chapters')}>All chapters →</button>
    </div>
    <Poster track={track} watch={() => films.open(index)} />
    {films.dialog}
  </section>
}
