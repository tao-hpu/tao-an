'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import ArtistMark from '../ArtistMark'
import recording from './recording.json'

const { lines, wave } = recording
const duration = 90
// The video matches the master at 02:17.0065. The preview starts at 01:24.4.
const cutStart = 137.0065 - 84.4
const cutLength = 22.016
const preview = lines.filter((line): line is typeof line & { at: number } => line.at !== null)
const chapters = [
  { at: 0, name: 'Good manners' },
  { at: 37.91, name: 'Nice shirt' },
  { at: cutStart, name: 'What I cut' },
  { at: 75.18, name: 'Half off' },
]
const sections = [
  { id: 'listen', label: 'Listen' },
  { id: 'notes', label: 'Liner Notes' },
  { id: 'lyrics', label: 'Lyrics' },
]
const bars = wave.map((height, i) => 'M' + (i * 4 + 1.5) + ' ' + (32 - height / 2) + 'v' + height).join('')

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

function Vinyl({ turning, still }: { turning: boolean; still: boolean }) {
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
    <div className="platter" aria-hidden="true">
      <div ref={disc} className={still ? 'disc' : 'disc spin'}><div className="label" /></div>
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

function Notes() {
  return (
    <section className="section side note" id="notes" aria-labelledby="note-title">
      <div className="rail">
        <h2 id="note-title">LINER NOTES</h2>
        <figure className="photo">
          <img width={1280} height={1280} src="/music-art/perfectly-innocent.webp" alt="TAO HAI looks over his glass at a white sleeve." loading="lazy" />
        </figure>
      </div>
      <div className="text">
        <div id="story-en" className="english">
          <p>There’d been nothing but ice in my glass for ten minutes. I took another sip.</p>
          <p>White cotton, sleeves rolled twice. He put a hand on the small of my back to squeeze past. By the time I opened my mouth, I’d cut a three-minute thought down to two words.</p>
          <blockquote className="quote">“Nice shirt.”</blockquote>
          <p>I let the bassline do the rest of the talking. Then he told me he got the shirt half off.</p>
        </div>
      </div>
    </section>
  )
}

function Lyrics({ active, jump, bilingual, toggleChinese }: {
  active: number
  jump: (seconds: number) => void
  bilingual: boolean
  toggleChinese: () => void
}) {
  const [all, setAll] = useState(false)
  return (
    <section className="section side read" id="lyrics" aria-labelledby="lyric-title">
      <div className="rail">
        <h2 id="lyric-title">LYRICS</h2>
        <div className="options">
          <button id="sample" aria-pressed={!all} onClick={() => setAll(false)}>Preview</button>
          <button id="whole" aria-pressed={all} onClick={() => setAll(true)}>Full lyrics</button>
          <button id="lang" aria-controls="lines live-lyric" aria-pressed={bilingual} onClick={toggleChinese}>
            {bilingual ? 'Hide Chinese' : 'Show Chinese'}
          </button>
        </div>
        <p className="help">Select a timestamped line to play it in the 90-second preview.</p>
      </div>
      <div id="lines" className={bilingual ? '' : 'solo'}>
        {(all ? lines : preview).map(({ at, en, cn, newStanza }, i) => {
          const cls = newStanza && i > 0 ? 'line new-stanza' : 'line'
          const words = <><span className="en" lang="en">{en}</span>{bilingual && <span className="cn" lang="zh-CN">{cn}</span>}</>
          return at === null
            ? <div key={i} className={cls}><span aria-hidden="true" />{words}</div>
            : <button key={i} className={cls} aria-current={at === active || undefined} onClick={() => jump(at)}>
                <time dateTime={'PT' + at + 'S'}>{clock(Math.round(at))}</time>{words}
              </button>
        })}
      </div>
    </section>
  )
}

export default function Player() {
  const audio = useRef<HTMLAudioElement>(null)
  const title = useRef<HTMLHeadingElement>(null)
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
    const heading = title.current!
    const resize = new ResizeObserver(() => {
      const ratio = heading.parentElement!.clientWidth / heading.offsetWidth
      heading.style.transform = 'scaleX(' + Math.min(1, ratio) + ')'
    })
    resize.observe(heading.parentElement!)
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
      resize.disconnect()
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
  function jump(seconds: number) {
    seek(seconds)
    start()
  }
  function toggle() {
    if (audio.current!.paused) start()
    else audio.current!.pause()
  }
  const current = preview.reduce((last, row) => row.at <= time + .025 ? row : last, preview[0])
  const chapter = chapters.reduce((last, row) => row.at <= time ? row : last)
  const cutTime = time - cutStart
  const inCut = cutTime >= 0 && cutTime < cutLength
  const half = time >= 78.1 && time < 83.1
  const advancing = playing && !buffering
  const mini = below && started && time < duration
  const playButton = (
    <button className="play" aria-label={playing ? 'Pause preview' : 'Play preview'} onClick={toggle}>
      <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d={playing ? 'M6 4h7v24H6zm13 0h7v24h-7z' : 'M7 4.9Q7 2 9.6 3.5l19 11q2.6 1.5 0 3l-19 11Q7 30 7 27Z'} />
      </svg>
    </button>
  )

  return (
    <div lang="en">
      <header className="flex wrap">
        <a href="/music" aria-label="Back to TAO HAI music"><ArtistMark /></a>
        <nav aria-label="On this page">
          {sections.map(s => <a key={s.id} href={'#' + s.id} aria-current={s.id === section ? 'location' : undefined}>{s.label}</a>)}
        </nav>
      </header>
      <main className="wrap" id="main">
        <section id="listen" aria-label="Radio Edit preview">
          <figure id="record" className={'record' + (inCut ? ' in-cut' : '') + (half ? ' half' : '')}>
            <Vinyl turning={advancing} still={still} />
            <div className="sleeve">
              <img alt="A red label embroidered with RADIO EDIT and TAO HAI on a white shirt cuff." width={1280} height={1280} src="/music-art/radio-edit.webp" fetchPriority="high" />
              <CutVideo time={cutTime} playing={advancing} still={still} text={current.en} offset={time - current.at} />
            </div>
          </figure>
          <div className="info">
            <div className="eyeline"><span lang="en">TAO HAI / 01</span><span>Preview 1:30 · Track 4:54</span></div>
            <div className="song-title"><h1 lang="en" ref={title}>RADIO <span>EDIT</span></h1></div>
            <p className="tagline" lang="en">I said two words. The rest is on this record.</p>
            <div className="caption" id="live-lyric">
              <p id="phrase">{current.en}</p>
              {bilingual && <p id="zh" lang="zh-CN">{current.cn}</p>}
            </div>
            <audio id="master" ref={audio} src="/music-art/preview.mp3" preload="metadata"
              onPlay={() => { setPlaying(true); setBuffering(true); setStarted(true) }}
              onPlaying={() => setBuffering(false)}
              onWaiting={() => setBuffering(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => { setStarted(false); setPlaying(false) }}
              onTimeUpdate={event => setTime(Math.min(duration, event.currentTarget.currentTime))}
              onSeeked={event => setTime(Math.min(duration, event.currentTarget.currentTime))}
              onError={() => { setError(true); setPlaying(false) }} />
            <div className="player" id="deck">
              {playButton}
              <div>
                <div className="scrub" style={{ '--played': time / duration * 100 + '%' } as CSSProperties}>
                  <div className="wave" aria-hidden="true">
                    <svg viewBox="0 0 448 64" preserveAspectRatio="none"><path id="shape" d={bars} /></svg>
                    <svg className="progress" viewBox="0 0 448 64" preserveAspectRatio="none"><use href="#shape" /></svg>
                  </div>
                  <input type="range" id="seek" aria-label="Preview position" min={0} max={duration} step={0.1}
                    value={time} aria-valuetext={clock(time) + ' / 01:30'} onChange={e => seek(Number(e.target.value))} />
                </div>
                <div className="time flex"><span className="elapsed">{clock(time)}</span><span>01:30</span></div>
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
            <noscript><audio controls preload="none" src="/music-art/preview.mp3" /></noscript>
          </div>
        </section>
        <Notes />
        <Lyrics active={current.at} jump={jump} bilingual={bilingual} toggleChinese={() => setBilingual(value => !value)} />
      </main>
      <footer className="wrap flex"><a href="/music" className="mono" lang="en">← TAO HAI / MUSIC</a><a href="#top">Back to top ↑</a></footer>
      <aside id="mini" aria-label="Preview controls" className={mini ? 'visible' : ''}>
        <div className="wrap flex">
          {playButton}
          <div className="mini-caption">
            <span>{current.en}</span>
            {bilingual && <span lang="zh-CN">{current.cn}</span>}
          </div>
          <span className="mono"><span className="elapsed">{clock(time)}</span> / 01:30</span>
          <a href="#listen">Player ↑</a>
        </div>
      </aside>
    </div>
  )
}
