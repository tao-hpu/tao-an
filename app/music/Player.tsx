'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import ArtistLinks from './ArtistLinks'
import { useFilms, WatchFilm, type Film } from './Films'
import { desktopRoom } from './arrival'
import ArtistMark from './ArtistMark'
import { Camera, Extension } from './RoomControls'
import RecordStage from './RecordStage'
import VinylViewer from './VinylViewer'
import LyricPrint, { type PrintKind } from './LyricPrint'

type Line = { at: number; until?: number; en: string; cn: string; newStanza?: boolean }
type Song = {
  slug: string
  title: string
  length: number
  notes: ReactNode
  tagline: string
  cover: string
  label?: string
  print?: string
  alt: string
  audio: string
  film?: Film
  chapters: { at: number; name: string; visual?: 'film' | PrintKind }[]
  recording: { previewStart: number; lines: Line[]; wave: number[] }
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
// Each sleeve insert starts on its marked chapter, in preview seconds.
const cutLength = 22.016
const visualLength: Record<'film' | PrintKind, number> = {
  film: cutLength, tag: 14.29, dial: 17.32, strings: 16.04, napkin: 15.5, cowboy: 12.169,
  shades: 15.38, ice: 15.8, tape: 16.05, bell: 12.43,
}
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
  const [shown, setShown] = useState(false)
  useEffect(() => {
    if (turning) setShown(true)
  }, [turning])
  return (
    <div className={'platter' + (shown || turning ? '' : ' tucked')} aria-hidden="true">
      <Disc cover={cover} turning={turning} still={still} />
      <span className="spindle" />
    </div>
  )
}

function Disc({ turning, still, cover }: Motion & { cover: string }) {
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
    const duration = (turning ? 520 : 900) * Math.abs(to - from)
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
  }, [turning, still])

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

export default function Player({ album, initialTrack, initialRoom = false }: {
  album: Album; initialTrack?: string; initialRoom?: boolean
}) {
  const [camera, setCamera] = useState<'fixed' | 'explore' | 'cinematic'>('fixed')
  const explore = camera === 'explore'
  const cinematic = camera === 'cinematic'
  const [phone, setPhone] = useState(false)
  const [wantsRoom, setWantsRoom] = useState(initialRoom)
  const [desktop, setDesktop] = useState(false)
  const [modeled, setModeled] = useState(false)
  const [panel, setPanel] = useState<'notes' | 'lyrics' | 'tracks' | null>(null)
  const films = useFilms(album, stop)
  const canEnter = desktop && modeled
  const room = canEnter && wantsRoom
  useEffect(() => {
    const media = matchMedia(desktopRoom)
    const update = () => setDesktop(media.matches)
    update()
    if (new URLSearchParams(location.search).get('view') === 'th01') setWantsRoom(true)
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    if (!room || films.active) return
    function escape(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (panel) setPanel(null)
        else setCamera('fixed')
      }
    }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [room, panel, films.active])

  const { tracks } = album
  const [index, setIndex] = useState(() => Math.max(0, tracks.findIndex(s => s.slug === initialTrack)))
  const song = tracks[index]
  const { recording: { lines, wave, previewStart }, chapters } = song
  const cue = chapters.find(c => c.visual)
  const radioEditVideo = cue?.visual === 'film'
  const preview = lines.filter(line => inPreview(line.at, previewStart))
  const bars = wave.map((height, i) => 'M' + (i * 4 + 1.5) + ' ' + (32 - height / 2) + 'v' + height).join('')
  const audio = useRef<HTMLAudioElement>(null)
  const still = useReducedMotion()
  useEffect(() => {
    if (!room) setPhone(false)
    if (!room || (cinematic && (still || panel === 'notes' || panel === 'lyrics'))) setCamera('fixed')
  }, [room, cinematic, panel, still])
  const [playing, setPlaying] = useState(false)
  const [cuing, setCuing] = useState(false)
  const pending = useRef<{ media: HTMLAudioElement; index: number } | null>(null)
  const continuous = useRef(false)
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

  function playNow(media: HTMLAudioElement) {
    pending.current = null
    void media.play().catch(err => {
      if (media !== audio.current || err.name === 'AbortError') return
      setCuing(false)
      setError(true)
    })
  }
  function stop() {
    continuous.current = false
    pending.current = null
    setCuing(false)
    audio.current?.pause()
  }
  function start(target = index) {
    const media = audio.current!
    setError(false)
    if (!room || still || document.hidden) {
      playNow(media)
      return
    }
    // A new request supersedes any previous move. Only a lowered stylus releases it.
    if (media.ended) media.currentTime = 0
    media.pause()
    pending.current = { media, index: target }
    setCuing(true)
  }
  function landed(target: number) {
    const request = pending.current
    if (request && request.index === target && request.media === audio.current) playNow(request.media)
  }
  useEffect(() => {
    // Background tabs can suspend the animation before the stylus lands.
    function releaseCue() {
      const request = pending.current
      if (request && request.media === audio.current && (!room || still || document.hidden)) playNow(request.media)
    }
    releaseCue()
    document.addEventListener('visibilitychange', releaseCue)
    return () => document.removeEventListener('visibilitychange', releaseCue)
  }, [room, still])

  function seek(seconds: number) {
    if (room && !still && !audio.current!.paused) start()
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
    if (pending.current || !audio.current!.paused) stop()
    else start()
  }
  function selectTrack(next: number, position?: number, playFromCue = false) {
    const resume = playFromCue || position === undefined || !!pending.current || !audio.current!.paused
    if (next === index) {
      if (position === undefined) toggle()
      else seek(position * duration)
      return
    }
    stop()
    flushSync(() => {
      setTime(0)
      setPlaying(false)
      if (!resume) setStarted(false)
      setBuffering(false)
      setIndex(next)
    })
    if (position !== undefined) seek(position * duration)
    if (resume) start(next)
    const nextSong = tracks[next]
    window.history.replaceState(null, '', '/music/' + nextSong.slug + (room ? '?view=th01' : window.location.hash))
    document.title = nextSong.title + ' · TAO HAI'
  }
  function advance() {
    selectTrack((index + 1) % tracks.length)
  }
  function callRoom() {
    setPhone(false)
    const number = tracks.findIndex(track => track.slug === 'she-did-the-rest')
    if (number < 0) return
    const { lines: lyrics, previewStart: offset } = tracks[number].recording
    const whisper = lyrics.find(line => line.en === 'Room for three?')
    const point = whisper ? Math.max(0, whisper.at - offset - .28) : 0
    if (number === index) jump(point)
    else selectTrack(number, point / duration, true)
  }
  const trackTime = time + previewStart
  // An excerpt can start with an instrumental lead-in before the first lyric.
  const lastLine = preview.reduce<Line | undefined>((last, row) => row.at <= trackTime + .025 ? row : last, undefined)
  const interlude = lastLine?.until !== undefined && trackTime >= lastLine.until
  const current = interlude ? undefined : lastLine
  const chapter = chapters.reduce((last, row) => row.at <= time ? row : last)
  const cutTime = time - (cue?.at ?? 0)
  const inCut = cue?.visual && cutTime >= 0 && cutTime < visualLength[cue.visual]
  const half = radioEditVideo && time >= 78.1 && time < 83.1
  const advancing = playing && !buffering
  const engaged = cuing || playing
  const mini = below && started && !room
  function switchRoom(next: boolean) {
    setCamera('fixed')
    setWantsRoom(next)
    setPanel(null)
    window.history.replaceState(null, '', '/music/' + song.slug + (next ? '?view=th01' : ''))
    document.title = song.title + ' · TAO HAI'
    window.scrollTo(0,0)
  }
  useEffect(() => {
    if (!room || panel !== 'lyrics') return
    const active = document.querySelector<HTMLElement>('#lines .line[aria-current]')
    if (active && !active.closest('#lines')?.matches(':hover')) {
      active.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' })
    }
  }, [current?.at, panel, room, still])
  const playButton = (
    <button className="play" aria-label={engaged ? 'Pause preview' : 'Play preview'} onClick={toggle}>
      <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d={engaged ? 'M6 4h7v24H6zm13 0h7v24h-7z' : 'M7 4.9Q7 2 9.6 3.5l19 11q2.6 1.5 0 3l-19 11Q7 30 7 27Z'} />
      </svg>
    </button>
  )

  return (
    <div className={'album-view' + (room ? ' room-on' : '')} data-panel={room ? panel ?? 'none' : undefined} lang="en">
      <header className="flex wrap">
        <a href={room ? '/#after-hours' : '/music'} aria-label={room ? 'Back to Tao An' : 'Back to TAO HAI music'}><ArtistMark /></a>
        {room && <div className="room-name">Motel 419 <span>TH-01</span></div>}
        <nav aria-label="Album">
          {canEnter && <button className="room-toggle" onClick={() => switchRoom(!room)}
            aria-label={room ? 'Album mode' : 'TH-01 turntable mode'}>
            <svg width="22" height="20" viewBox="0 0 24 22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              {room ? <path d="M2 3h15v16H2zM18 5a6 6 0 0 1 0 12m0-9a3 3 0 0 1 0 6" /> : <>
                <rect x="1" y="3" width="22" height="16" rx="2" /><circle cx="9" cy="11" r="5.2"/><path d="M9 10v2m10-6v7l-3 3" />
              </>}
            </svg>{room ? 'Album' : 'TH-01'}
          </button>}
          {room ? <>
            <Camera mode={camera} still={still} change={value => { setPanel(null); setCamera(value) }} />
            <button aria-pressed={panel==='tracks'} onClick={() => setPanel(panel==='tracks'?null:'tracks')}>Tracks</button>
            <button aria-pressed={panel==='notes'} onClick={() => setPanel(panel==='notes'?null:'notes')}>Liner Notes</button>
            <button aria-pressed={panel==='lyrics'} onClick={() => setPanel(panel==='lyrics'?null:'lyrics')}>Lyrics</button>
          </> : <>
            <a className="album-back" href="/music?view=albums"><span aria-hidden="true">← </span>Albums</a>
            {sections.map(s => <a key={s.id} href={'#' + s.id} aria-current={s.id === section ? 'location' : undefined}>{s.label}</a>)}
          </>}
          {tracks.some(track => track.film) && <button className="film-nav" aria-haspopup="dialog"
            onClick={() => films.open('chapters')}>Films</button>}
        </nav>
      </header>
      {films.dialog}
      {room && phone && <Extension close={() => setPhone(false)} connect={callRoom} />}
      <main className="wrap" id="main">
        <section id="listen" aria-label={album.title}>
          {room && explore && !panel && <p className="camera-hint">Drag to orbit · Shift + drag to pan · Scroll to zoom</p>}
          {room && panel && <button className="room-close" onClick={() => setPanel(null)} aria-label="Close panel">×</button>}
          <div className="album-heading">
            <h1>{album.title}</h1>
            <p className="tagline">{album.tagline}</p>
          </div>
          <div className="artwork">
            <VinylViewer album={album} index={index} turning={advancing || cuing} still={still} room={room} cameraMode={room ? camera : 'fixed'} onReady={setModeled}
              actions={{ toggle, dial: () => setPhone(true), stopFilm: () => setCamera('fixed'), select: selectTrack, watch: films.open, landed, lift: () => { if (audio.current && !audio.current.paused) start() }, inspect: () => switchRoom(false),
                elapsed: () => audio.current?.currentTime ?? 0,
                progress: () => (audio.current?.currentTime ?? 0) / duration, seek: ratio => seek(duration * ratio) }}
              inCut={!!inCut} half={!!half} pause={stop}>
              <RecordStage id="record" className={'record' + (inCut ? ' in-cut' : '') + (half ? ' half' : '')}>
                <Vinyl turning={advancing} still={still} cover={song.label ?? song.print ?? song.cover} />
                <div className="sleeve">
                  <img alt={album.alt} width={1280} height={1280} src={album.cover} fetchPriority="high" />
                  {inCut && cue?.visual && cue.visual !== 'film' && (
                    <LyricPrint kind={cue.visual} from={cue.at} length={visualLength[cue.visual]} lines={lines} start={previewStart}
                      time={time} audio={audio} playing={advancing} still={still} />
                  )}
                  {radioEditVideo && <CutVideo time={cutTime} playing={advancing} still={still} text={current?.en ?? ''} offset={trackTime - (current?.at ?? trackTime)} />}
                </div>
              </RecordStage>
            </VinylViewer>
            <div className="caption" id="live-lyric">
              {current && (started || time > 0) ? <>
                <p id="phrase">{current.en}</p>
                {bilingual && <p id="zh" lang="zh-CN">{current.cn}</p>}
              </> : interlude ? <>
                <p className="sleeve-line">Instrumental</p>
                {bilingual && <p id="zh" lang="zh-CN">器乐间奏</p>}
              </> : <p className="sleeve-line">{song.tagline}</p>}
            </div>
          </div>
          <div className="info">
            {room && <h2 className="tracks-heading">Tracks</h2>}
            {song.film && <WatchFilm title={song.title} film={song.film} watch={() => films.open(index)} />}
            <ol className="tracklist" aria-label="Tracks">
              {tracks.map((track, i) => (
                <li key={track.slug}>
                  <button className="track" onClick={() => selectTrack(i)}
                    aria-current={i === index ? 'true' : undefined}
                    aria-label={(i === index && engaged ? 'Pause ' : 'Play ') + track.title}>
                    <span className="mono">{String(i + 1).padStart(2, '0')}</span>
                    <span className="track-title">{track.title}</span>
                    {i === index && <svg width="19" height="19" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d={engaged ? 'M4 3h4v14H4zm8 0h4v14h-4z' : 'M5 3v14l12-7Z'} />
                    </svg>}
                    <time className="mono" dateTime={'PT' + track.length + 'S'}>{clock(Math.round(track.length))}</time>
                  </button>
                </li>
              ))}
            </ol>
            {/* Keep one audio element so the listener's play gesture carries across the album. */}
            <audio id="master" ref={audio} src={song.audio} preload={wantsRoom && !started ? 'none' : 'metadata'}
              onPlay={() => { setPlaying(true); setBuffering(true); setStarted(true) }}
              onPlaying={() => { continuous.current = true; setBuffering(false); setCuing(false) }}
              onWaiting={() => setBuffering(true)}
              onPause={({ currentTarget }) => {
                // At a natural end the browser fires pause before ended.
                if (!currentTarget.ended) continuous.current = false
                setPlaying(false)
              }}
              onEnded={({ currentTarget }) => {
                if (continuous.current && currentTarget.ended) advance()
              }}
              onTimeUpdate={event => setTime(Math.min(duration, event.currentTarget.currentTime))}
              onSeeked={event => setTime(Math.min(duration, event.currentTarget.currentTime))}
              onError={() => { continuous.current = false; pending.current = null; setCuing(false); setError(true); setPlaying(false) }} />
            <div className="player" id="deck">
              {room && <button className="room-track" onClick={() => setPanel(panel==='tracks'?null:'tracks')} aria-label="Show tracks">
                <img src={song.print ?? song.cover} alt="" width={58} height={58} />
                <span><strong>{song.title}</strong><small>{album.title}</small></span>
              </button>}
              <div className="transport">
                <button className="skip" aria-label="Previous track" onClick={() => selectTrack((index + tracks.length - 1) % tracks.length)}><SkipIcon back /></button>
                {playButton}
                <button className="skip" aria-label="Next track" onClick={advance}><SkipIcon /></button>
              </div>
              <div>
                {scrubber('seek')}
                <div className="time flex"><span className="elapsed">{clock(time)}</span><span>Preview · 01:30</span></div>
              </div>
            </div>
            <div className="chapters" aria-label="Jump to a section" lang="en">
              {chapters.map(c => (
                <button key={c.at} aria-current={chapter === c || undefined} onClick={() => {
                  if (room && c.visual) {
                    setPanel(null)
                    if (explore) setCamera('fixed')
                  } else if (c.visual) {
                    document.querySelector('.vinyl-viewer')?.scrollIntoView({ block: 'nearest', behavior: still ? 'instant' : 'smooth' })
                  }
                  jump(c.at)
                }}>
                  <span className="mono">{clock(Math.round(c.at))}{c.visual && <span className="visual-mark"> · Visual</span>}</span>{c.name}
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
      <footer className="wrap flex"><a href="/music?view=albums" className="mono" lang="en">← All albums</a><a href="#top">Back to top ↑</a></footer>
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
            <img src={song.print ?? song.cover} alt="" width={42} height={42} />
            <span><strong>{song.title}</strong>Player ↑</span>
          </a>
        </div>
      </aside>
    </div>
  )
}
