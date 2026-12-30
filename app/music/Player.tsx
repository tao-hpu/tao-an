'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import ArtistLinks from './ArtistLinks'
import ArtistMark from './ArtistMark'
import RecordStage from './RecordStage'

type Line = { at: number; en: string; cn: string; newStanza?: boolean }
type Song = {
  slug: string
  title: string
  length: number
  notes: ReactNode
  tagline: string
  cover: string
  alt: string
  audio: string
  chapters: { at: number; name: string }[]
  recording: { previewStart: number; lines: Line[]; wave: number[] }
  radioEditVideo?: boolean
}
export type Album = {
  slug: string
  title: string
  tagline: string
  cover: string
  alt: string
  tracks: Song[]
}

const duration = 90
// Position of the RADIO EDIT video on the full track.
const cutStart = 137.0065
const cutLength = 22.016
const sections = [
  { id: 'notes', label: 'Liner Notes' },
  { id: 'lyrics', label: 'Lyrics' },
]

function clock(seconds: number) {
  const value = Math.floor(seconds)
  return '0' + Math.floor(value / 60) + ':' + String(value % 60).padStart(2, '0')
}

function useReducedMotion() {
  const [still, setStill] = useState(false)
  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setStill(motion.matches)
    update()
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])
  return still
}

type Motion = { turning: boolean; still: boolean }

function Vinyl({ turning, still, cover }: Motion & { cover: string }) {
  // Until first playback the label can change while hidden in the sleeve.
  const [shown, setShown] = useState<string | null>(null)
  const tucked = shown === null && !turning
  const label = shown ?? cover
  const swapping = !still && label !== cover
  useEffect(() => {
    if (tucked || shown === cover) return
    if (shown === null || still) {
      setShown(cover)
      return
    }
    // Hide the outgoing label before switching records.
    const timer = window.setTimeout(() => setShown(cover), 375)
    return () => window.clearTimeout(timer)
  }, [cover, shown, still, tucked])

  return (
    <div className={'platter' + (tucked ? ' tucked' : swapping ? ' swapping' : '')} aria-hidden="true">
      <Disc key={label} cover={label} turning={turning && !swapping} still={still} swapping={swapping} />
      <span className="spindle" />
    </div>
  )
}

function Disc({ turning, still, cover, swapping }: Motion & { cover: string; swapping: boolean }) {
  const disc = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (still) return
    const [spin] = disc.current!.getAnimations()
    if (!spin) return

    // Change speed without resetting the angle, even mid-ramp.
    const from = spin.playState === 'paused' ? 0 : spin.playbackRate
    const to = turning ? 1 : 0
    if (from === to) {
      if (!turning) spin.pause()
      return
    }
    const duration = (turning ? 520 : swapping ? 330 : 900) * Math.abs(to - from)
    const start = performance.now()
    if (turning) {
      spin.playbackRate = from
      spin.play()
    }

    let frame: number
    function tick(now: number) {
      const t = Math.min(1, Math.max(0, (now - start) / duration))
      const eased = t * t * (3 - 2 * t)
      spin.updatePlaybackRate(from + (to - from) * eased)
      if (t < 1) frame = requestAnimationFrame(tick)
      else if (!turning) spin.pause()
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [turning, still, swapping])

  return (
    <div ref={disc} className={still ? 'disc' : 'disc spin'}>
      <svg className="etching" viewBox="-200 -200 400 400" focusable="false">
        <path id="runout" fill="none" d="M-102 0a102 102 0 0 1 204 0" />
        <text><textPath href="#runout" startOffset="50%" textAnchor="middle">TAO HAI</textPath></text>
        {/* Short, uneven groove marks rotate under the stationary light. */}
        <g fill="none" stroke="currentColor" strokeLinecap="round">
          <circle r="182" pathLength="360" strokeDasharray="18 92 3 101 28 118" strokeDashoffset="16" />
          <circle r="179" pathLength="360" strokeDasharray="9 213 15 123" strokeDashoffset="9" opacity=".4" />
          <circle r="151" pathLength="360" strokeDasharray="35 82 5 52 12 174" strokeDashoffset="-36" opacity=".65" />
          <circle r="131" pathLength="360" strokeDasharray="13 141 28 30 7 141" strokeDashoffset="-95" />
          <path d="M-62 85l-8 11m2-9-4 6M118-97l2 4M56 157l-1.5 2" />
        </g>
      </svg>
      <div className="label"><img src={cover} alt="" width={256} height={256} /></div>
    </div>
  )
}

function CutVideo({ time, playing, still, text, offset }: {
  time: number
  still: boolean
  playing: boolean
  text: string
  offset: number
}) {
  const video = useRef<HTMLVideoElement>(null)
  const visible = time >= 0 && time < cutLength
  const load = time > -4 && !still
  useEffect(() => {
    const film = video.current
    if (!film || !load) return
    function align() {
      if (!film || !film.readyState) return
      if (!visible) {
        film.pause()
        return
      }
      if (!film.seeking && Math.abs(film.currentTime - time) > .16) film.currentTime = time
      if (!playing) film.pause()
      else if (film.paused && !film.ended) void film.play().catch(() => {})
    }
    align()
    film.addEventListener('loadedmetadata', align)
    return () => film.removeEventListener('loadedmetadata', align)
  }, [load, time, playing, visible])

  const kind = time > 16.6 ? 'end' : text.startsWith('Radio') ? 'radio' : text === 'What I cut' ? 'what' : 'cut'
  const words = { end: ['edit.'], radio: ['RADIO', 'RADIO', 'EDIT'], what: ['WHAT', 'I CUT'], cut: ['CUT', 'CUT', 'CUT'] }[kind]
  const lit = still || kind === 'end' || kind === 'what' ? words.length : 1 + Math.floor(offset / (kind === 'radio' ? .72 : .32))
  return (
    <div className="visual" aria-hidden="true">
      <video id="film" ref={video} muted playsInline disablePictureInPicture preload={load ? 'auto' : 'none'}
        src={load ? '/music-art/cut.mp4' : undefined} />
      {visible && <>
        <div className="cuttype" data-kind={kind} lang="en">
          {words.map((word, i) => <span key={i} className={i < lit ? 'lit' : ''}>{word}</span>)}
        </div>
        <div className="cutmarks mono"><span>TAO HAI</span><span>{clock(time)} / 00:22</span></div>
      </>}
    </div>
  )
}

function Notes({ song }: { song: Song }) {
  return (
    <section className="section side note" id="notes" aria-labelledby="note-title">
      <div className="rail">
        <div><h2 id="note-title">Liner Notes</h2><p className="note-track">{song.title}</p></div>
        <figure className="photo">
          <img width={1280} height={1280} src={song.cover} alt={song.alt} loading="lazy" />
        </figure>
      </div>
      <div className="text">
        <div id="story-en" className="english">
          {song.notes}
        </div>
      </div>
    </section>
  )
}

function inPreview(at: number, start: number) {
  return at >= start && at < start + duration
}

function Lyrics({ title, lines, previewStart, active, jump, bilingual, toggleChinese }: {
  title: string
  lines: Line[]
  previewStart: number
  active: number | undefined
  jump: (seconds: number) => void
  bilingual: boolean
  toggleChinese: () => void
}) {
  const [all, setAll] = useState(false)
  return (
    <section className="section side read" id="lyrics" aria-labelledby="lyric-title">
      <div className="rail">
        <h2 id="lyric-title">Lyrics</h2>
        <p className="note-track">{title}</p>
        <div className="options">
          <button id="sample" aria-pressed={!all} onClick={() => setAll(false)}>Preview</button>
          <button id="whole" aria-pressed={all} onClick={() => setAll(true)}>Full lyrics</button>
          <button id="lang" aria-controls="lines live-lyric" aria-pressed={bilingual} onClick={toggleChinese}>
            {bilingual ? 'Hide Chinese' : 'Show Chinese'}
          </button>
        </div>
        <p className="help">
          {all
            ? <>Full track times. Underlined times play the preview ({clock(Math.round(previewStart))}–{clock(Math.round(previewStart + duration))}).</>
            : 'Select a line to play it in the 90-second preview.'}
        </p>
      </div>
      <div id="lines" className={bilingual ? '' : 'solo'}>
        {(all ? lines : lines.filter(l => inPreview(l.at, previewStart))).map(({ at, en, cn, newStanza }, i) => {
          const position = Math.round((at - previewStart) * 1000) / 1000
          const stamp = all ? at : position
          const cls = newStanza && i > 0 ? 'line new-stanza' : 'line'
          const words = <><span className="en" lang="en">{en}</span>{bilingual && <span className="cn" lang="zh-CN">{cn}</span>}</>
          const cue = <time dateTime={'PT' + stamp + 'S'}>{clock(Math.round(stamp))}</time>
          return inPreview(at, previewStart)
            ? <button key={at} className={cls} aria-current={at === active || undefined} onClick={() => jump(position)}>
                {cue}{words}
              </button>
            : <div key={at} className={cls}>{cue}{words}</div>
        })}
      </div>
    </section>
  )
}

function SkipIcon({ back = false }: { back?: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor" style={back ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M4 4.8Q4 3.7 5 4.3l11 7q1 .7 0 1.4l-11 7q-1 .6-1-.5ZM18 4h2v16h-2z" />
    </svg>
  )
}

export default function Player({ album, initialTrack }: { album: Album; initialTrack?: string }) {
  const { tracks } = album
  const [index, setIndex] = useState(() => Math.max(0, tracks.findIndex(s => s.slug === initialTrack)))
  const song = tracks[index]
  const { recording: { lines, wave, previewStart }, chapters, radioEditVideo } = song
  const preview = lines.filter(line => inPreview(line.at, previewStart))
  const bars = wave.map((height, i) => 'M' + (i * 4 + 1.5) + ' ' + (32 - height / 2) + 'v' + height).join('')
  const audio = useRef<HTMLAudioElement>(null)
  const still = useReducedMotion()
  const [playing, setPlaying] = useState(false)
  const [bilingual, setBilingual] = useState(false)
  const [buffering, setBuffering] = useState(false)
  const [time, setTime] = useState(0)
  const [below, setBelow] = useState(false)
  const [section, setSection] = useState('listen')
  const [error, setError] = useState(false)
  const [started, setStarted] = useState(false)

  useEffect(() => {
    const deck = document.getElementById('deck')!
    const targets = sections.map(s => document.getElementById(s.id)!)
    const scroll = () => {
      setBelow(deck.getBoundingClientRect().bottom < 0)
      const current = targets.filter(el => el.getBoundingClientRect().top <= innerHeight * .3).pop()
      setSection(current?.id ?? 'listen')
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [])

  function start() {
    setError(false)
    void audio.current!.play().catch(err => {
      if (err.name !== 'AbortError') setError(true)
    })
  }
  function seek(seconds: number) {
    audio.current!.currentTime = seconds
    setTime(seconds)
  }
  function scrubber(id: 'seek' | 'mini-seek') {
    const shape = id + '-shape'
    return (
      <div className="scrub" style={{ '--played': time / duration * 100 + '%' } as CSSProperties}>
        <div className="wave" aria-hidden="true">
          <svg viewBox="0 0 448 64" preserveAspectRatio="none"><path id={shape} d={bars} /></svg>
          <svg className="progress" viewBox="0 0 448 64" preserveAspectRatio="none"><use href={'#' + shape} /></svg>
        </div>
        <input type="range" id={id} aria-label="Preview position" min={0} max={duration} step={0.1}
          value={time} aria-valuetext={clock(time) + ' / ' + clock(duration)} onChange={e => seek(Number(e.target.value))} />
      </div>
    )
  }
  function jump(seconds: number) {
    seek(seconds)
    start()
  }
  function toggle() {
    if (audio.current!.paused) start()
    else audio.current!.pause()
  }
  function selectTrack(next: number) {
    if (next === index) {
      toggle()
      return
    }
    audio.current!.pause()
    // Play the new element in the original tap, including on mobile Safari.
    flushSync(() => {
      setTime(0)
      setPlaying(false)
      setStarted(false)
      setBuffering(false)
      setIndex(next)
    })
    start()
    const nextSong = tracks[next]
    window.history.replaceState(null, '', '/music/' + nextSong.slug + window.location.hash)
    document.title = nextSong.title + ' · TAO HAI'
  }
  const trackTime = time + previewStart
  // An excerpt can start with an instrumental lead-in before the first lyric.
  const current = preview.reduce<Line | undefined>((last, row) => row.at <= trackTime + .025 ? row : last, undefined)
  const chapter = chapters.reduce((last, row) => row.at <= time ? row : last)
  const cutTime = trackTime - cutStart
  const inCut = radioEditVideo && cutTime >= 0 && cutTime < cutLength
  const half = radioEditVideo && time >= 78.1 && time < 83.1
  const advancing = playing && !buffering
  const mini = below && started
  const playButton = (
    <button className="play" aria-label={playing ? 'Pause preview' : 'Play preview'} onClick={toggle}>
      <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d={playing ? 'M6 4h7v24H6zm13 0h7v24h-7z' : 'M7 4.9Q7 2 9.6 3.5l19 11q2.6 1.5 0 3l-19 11Q7 30 7 27Z'} />
      </svg>
    </button>
  )

  return (
    <div className="album-view" lang="en">
      <header className="flex wrap">
        <a href="/music" aria-label="Back to TAO HAI music"><ArtistMark /></a>
        <nav aria-label="Album">
          <a className="album-back" href="/music"><span aria-hidden="true">← </span>Albums</a>
          {sections.map(s => <a key={s.id} href={'#' + s.id} aria-current={s.id === section ? 'location' : undefined}>{s.label}</a>)}
        </nav>
      </header>
      <main className="wrap" id="main">
        <section id="listen" aria-label={album.title}>
          <div className="album-heading">
            <h1>{album.title}</h1>
            <p className="tagline">{album.tagline}</p>
          </div>
          <div className="artwork">
            <RecordStage id="record" className={'record' + (inCut ? ' in-cut' : '') + (half ? ' half' : '')}>
              <Vinyl turning={advancing} still={still} cover={song.cover} />
              <div className="sleeve">
                <img alt={album.alt} width={1280} height={1280} src={album.cover} fetchPriority="high" />
                {radioEditVideo && <CutVideo time={cutTime} playing={advancing} still={still} text={current?.en ?? ''} offset={trackTime - (current?.at ?? trackTime)} />}
              </div>
            </RecordStage>
            <div className="caption" id="live-lyric">
              {current && (started || time > 0) ? <>
                <p id="phrase">{current.en}</p>
                {bilingual && <p id="zh" lang="zh-CN">{current.cn}</p>}
              </> : <p className="sleeve-line">{song.tagline}</p>}
            </div>
          </div>
          <div className="info">
            <ol className="tracklist" aria-label="Tracks">
              {tracks.map((track, i) => (
                <li key={track.slug}>
                  <button className="track" onClick={() => selectTrack(i)}
                    aria-current={i === index ? 'true' : undefined}
                    aria-label={(i === index && playing ? 'Pause ' : 'Play ') + track.title}>
                    <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                    <span className="track-title">{track.title}</span>
                    {i === index && <svg width="19" height="19" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d={playing ? 'M4 3h4v14H4zm8 0h4v14h-4z' : 'M5 3v14l12-7Z'} />
                    </svg>}
                    <time className="mono" dateTime={'PT' + track.length + 'S'}>{clock(Math.round(track.length))}</time>
                  </button>
                </li>
              ))}
            </ol>
            <audio key={song.slug} id="master" ref={audio} src={song.audio} preload="metadata"
              onPlay={() => { setPlaying(true); setBuffering(true); setStarted(true) }}
              onPlaying={() => setBuffering(false)}
              onWaiting={() => setBuffering(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onTimeUpdate={event => setTime(Math.min(duration, event.currentTarget.currentTime))}
              onSeeked={event => setTime(Math.min(duration, event.currentTarget.currentTime))}
              onError={() => { setError(true); setPlaying(false) }} />
            <div className="player" id="deck">
              <div className="transport">
                <button className="skip" aria-label="Previous track" onClick={() => selectTrack((index + tracks.length - 1) % tracks.length)}><SkipIcon back /></button>
                {playButton}
                <button className="skip" aria-label="Next track" onClick={() => selectTrack((index + 1) % tracks.length)}><SkipIcon /></button>
              </div>
              <div>
                {scrubber('seek')}
                <div className="time flex"><span className="elapsed">{clock(time)}</span><span>Preview · 01:30</span></div>
              </div>
            </div>
            <div className="chapters" aria-label="Jump to a section" lang="en">
              {chapters.map(c => (
                <button key={c.at} aria-current={chapter === c || undefined} onClick={() => jump(c.at)}>
                  <span className="mono">{clock(Math.round(c.at))}</span>{c.name}
                </button>
              ))}
            </div>
            <p role="status" id="player-error">{error && 'Could not load the preview. Please try again.'}</p>
            <ArtistLinks />
            <noscript><audio controls preload="none" src={song.audio} /></noscript>
          </div>
        </section>
        <Notes song={song} />
        <Lyrics title={song.title} lines={lines} previewStart={previewStart} active={current?.at} jump={jump} bilingual={bilingual} toggleChinese={() => setBilingual(value => !value)} />
      </main>
      <footer className="wrap flex"><a href="/music" className="mono" lang="en">← All albums</a><a href="#top">Back to top ↑</a></footer>
      <aside id="mini" aria-label="Preview controls" className={mini ? 'visible' : ''}>
        <div className="wrap">
          <div className="mini-playing">
            {playButton}
            <div className="mini-caption">
              <span>{current?.en ?? song.title}</span>
              {bilingual && current && <span lang="zh-CN">{current.cn}</span>}
            </div>
          </div>
          <div className="mini-timeline mono">
            <span className="elapsed">{clock(time)}</span>
            {scrubber('mini-seek')}
            <span>{clock(duration)}</span>
          </div>
          <a href="#listen" className="mini-return" aria-label={'Back to player for ' + song.title}>
            <img src={song.cover} alt="" width={42} height={42} />
            <span><strong>{song.title}</strong>Player ↑</span>
          </a>
        </div>
      </aside>
    </div>
  )
}
