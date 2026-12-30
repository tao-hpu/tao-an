'use client'

import { useEffect, useRef, useState } from 'react'
import type { Playback } from './vinylScene'

const choices = [
  ['fixed', 'Fixed', 'Still camera'],
  ['explore', 'Explore', 'Orbit, pan and zoom'],
  ['cinematic', 'Cinematic', 'Slow camera cuts'],
] as const
type Mode = Playback['cameraMode']

export function Camera({ mode, change, still }: { mode: Mode; change: (mode: Mode) => void; still: boolean }) {
  const [open, show] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const dismiss = (event: Event) => {
      if (!wrap.current?.contains(event.target as Node)) show(false)
    }
    function escape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.stopPropagation()
        show(false)
        trigger.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener('keydown', escape, true)
    document.addEventListener('pointerdown', dismiss, true)
    document.addEventListener('focusin', dismiss)
    return () => {
      document.removeEventListener('keydown', escape, true)
      document.removeEventListener('pointerdown', dismiss, true)
      document.removeEventListener('focusin', dismiss)
    }
  }, [open])
  return (
    <div ref={wrap} className="room-camera">
      <button
        type="button"
        className="camera-view"
        ref={trigger}
        aria-expanded={open}
        aria-controls="camera-choices"
        onClick={() => show(!open)}
      >
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          aria-hidden="true"
        >
          <path d="M2 7h5l2-3h6l2 3h5v13H2z" strokeLinejoin="round" />
          <circle cx="12" cy="13" r="4" />
        </svg>
        Camera <span>{choices.find((c) => c[0] === mode)?.[1]}</span>
        <svg
          width="11"
          height="8"
          viewBox="0 0 12 8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          aria-hidden="true"
        >
          <path d="m1 1 5 5 5-5" />
        </svg>
      </button>
      <div hidden={!open} id="camera-choices" role="group" aria-label="Camera position">
        {choices.map(([id, name, detail]) => (
          <button
            key={id}
            type="button"
            disabled={id === 'cinematic' && still}
            aria-pressed={mode === id}
            onClick={() => {
              change(id)
              show(false)
              trigger.current?.focus({ preventScroll: true })
            }}
          >
            <span>{name}</span>
            <small>{id === 'cinematic' && still ? 'Reduced motion is on' : detail}</small>
          </button>
        ))}
      </div>
    </div>
  )
}

export function Extension({ close, connect }: { close: () => void; connect: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [digits, enter] = useState('')
  useEffect(() => {
    const node = dialog.current!
    node.showModal()
    return () => node.close()
  }, [])
  function press(key: string) {
    if (key === '*' || key === 'Backspace') enter(digits.slice(0, -1))
    else if (key === '#' || key === 'Enter') {
      if (digits === '419') connect()
      else enter('')
    } else if (/^\d$/.test(key)) enter(digits.length === 3 ? key : digits + key)
  }
  return (
    <dialog
      ref={dialog}
      className="room-phone"
      aria-labelledby="phone-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          return
        }
        if (/^[0-9*#]$/.test(e.key) || e.key === 'Backspace' || (e.key === 'Enter' && digits.length === 3)) {
          e.preventDefault()
          press(e.key)
        }
      }}
    >
      <div>
        <button className="hang-up" aria-label="Hang up" onClick={close}>
          ×
        </button>
        <h2 id="phone-title">Motel 419</h2>
        <output aria-live="polite">{digits.padEnd(3, '–')}</output>
        <p>
          {digits.length === 3
            ? digits === '419'
              ? 'Press # to connect.'
              : 'No answer. Try another room.'
            : 'Dial a room number.'}
        </p>
        <div className="phone-keys">
          {'123456789*0#'.split('').map((key) => (
            <button
              type="button"
              key={key}
              onClick={() => press(key)}
              aria-label={key === '*' ? 'Delete digit' : key === '#' ? 'Connect' : key}
            >
              {key}
            </button>
          ))}
        </div>
      </div>
    </dialog>
  )
}
