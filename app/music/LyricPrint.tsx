'use client'

import { useLayoutEffect, useRef, type RefObject } from 'react'

type Context = CanvasRenderingContext2D
type Line = { at: number; en: string; cn: string; sung?: string }
const paper = '#fff1cc'
const red = '#c91912'
const deep = '#093e45'
const tau = 2 * Math.PI
const heavy = '"Avenir Next Condensed", Impact, "Arial Narrow", sans-serif'

function type(ctx: Context, text: string, y: number, size: number, color: string, width = 640, family = heavy) {
  ctx.textAlign = 'center'
  ctx.font = '900 ' + size + 'px ' + family
  ctx.fillStyle = color
  ctx.fillText(text.toUpperCase(), 0, y, width)
}

function circle(ctx: Context, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.arc(x, y, r, 0, tau)
  ctx.fill()
}

// A screen-printed motel fob turns on its brass ring on each change of subject.
function tag(ctx: Context, words: string, seconds: number, age: number, line: number) {
  ctx.fillStyle = paper
  ctx.fillRect(-384, -384, 768, 768)
  ctx.fillStyle = '#e6b579'
  for (let i = -7; i <= 7; i++) ctx.fillRect(i * 62 - 12, -384, 24, 768)
  ctx.save()
  const flip = 1 - Math.min(1, age / 0.22)
  ctx.translate(0, -294)
  ctx.rotate(0.045 * Math.sin(1.55 * seconds) + 0.038 * (line % 2 ? 1 : -1) * Math.exp(-age * 3))
  ctx.scale(1 - 0.73 * flip * flip, 1)
  ctx.translate(0, 294)
  const fob = new Path2D(
    'M-45 -308 Q0 -344 45 -308 L317 -60 Q376 0 317 60 L45 308 Q0 344 -45 308 L-317 60 Q-376 0 -317 -60 Z',
  )
  ctx.fillStyle = '#722117'
  ctx.save()
  ctx.translate(6, 13)
  ctx.fill(fob)
  ctx.restore()
  ctx.fillStyle = line % 2 ? '#a70c0d' : red
  ctx.fill(fob)
  ctx.save()
  ctx.scale(0.929, 0.926)
  ctx.strokeStyle = paper
  ctx.lineWidth = 4
  ctx.stroke(fob)
  ctx.restore()
  circle(ctx, 0, -267, 22, '#e5b65f')
  circle(ctx, 0, -267, 14, '#662815')
  type(ctx, 'MOTEL', -188, 34, paper, 170, 'Georgia, serif')
  type(ctx, '419', -103, 91, paper, 175, 'Georgia, serif')
  ctx.fillStyle = paper
  ctx.fillRect(-72, -79, 144, 4)
  const parts = words.split(' ')
  const last = parts.pop()!
  type(ctx, parts.join(' '), 13, 86, paper, 551)
  type(ctx, last, 149, 156, paper, 368)
  type(ctx, '✦', 222, 54, paper)
  ctx.restore()
  for (const [color, w] of [
    ['#77441a', 25],
    ['#dda143', 18],
    ['#fff1af', 6],
  ] as const) {
    ctx.beginPath()
    ctx.ellipse(0, -344, 24, 80, 0, -Math.PI * 0.41, Math.PI * 0.91)
    ctx.strokeStyle = color
    ctx.lineWidth = w
    ctx.stroke()
  }
}

// Refraction lines pass under the volume dial. The pointer answers each lyric.
function dial(ctx: Context, words: string, seconds: number, age: number, line: number) {
  const water = ctx.createLinearGradient(0, -384, 80, 384)
  water.addColorStop(0, '#70e6d5')
  water.addColorStop(0.68, '#0c969f')
  water.addColorStop(1, '#066379')
  ctx.fillStyle = water
  ctx.fillRect(-384, -384, 768, 768)
  for (let row = -11; row <= 11; row++) {
    ctx.beginPath()
    for (let x = -400; x <= 404; x += 8) {
      const y =
        40 * row +
        15 * Math.sin(x * 0.018 + seconds * 0.91 + row * 0.73) +
        8 * Math.sin(x * 0.041 - seconds * 1.7 + row * 0.4)
      ctx.lineTo(x, y)
    }
    ctx.strokeStyle = row % 2 ? '#c8fcfaaa' : '#d4fcf959'
    ctx.lineWidth = 3 + (row % 3)
    ctx.stroke()
  }
  const values = [0.12, 0.64, 0.73, 0.77, 0.82, 0.87, 0.35, 0.43, 0.59]
  const value = values[line % values.length]
  const prev = values[Math.max(0, line - 1) % values.length]
  const pointer = value + (prev - value) * Math.pow(1 - Math.min(age / 0.65, 1), 3)
  circle(ctx, 0, 10, 327, '#044f59a8')
  circle(ctx, 0, 0, 324, paper)
  circle(ctx, 0, 0, 224, red)
  for (let i = 0; i <= 60; i++) {
    ctx.save()
    ctx.rotate((i / 60 - 0.5) * 1.54 * Math.PI)
    ctx.fillStyle = i <= pointer * 60 ? red : deep
    ctx.fillRect(i % 5 ? -2 : -5, -300, i % 5 ? 4 : 10, i % 5 ? 25 : 47)
    ctx.restore()
  }
  ctx.save()
  ctx.rotate((pointer - 0.5) * 1.54 * Math.PI)
  circle(ctx, 0, -240, 13, red)
  ctx.restore()
  type(ctx, 'VOL', 284, 45, deep, 205, 'Menlo, monospace')
  const parts = words.split(' ')
  const word = parts.pop()!
  if (parts.length) type(ctx, parts.join(' '), -29, 69, paper, 361)
  type(ctx, word, parts.length ? 90 : 44, 122, paper, 380)
}

// The same two f-holes frame the changing accent on the bridge of the violin.
function strings(ctx: Context, words: string, seconds: number, age: number, line: number) {
  ctx.fillStyle = '#8cd9d2'
  ctx.fillRect(-384, -384, 768, 768)
  ctx.fillStyle = paper
  for (let k = -7; k <= 7; k++) ctx.fillRect(-384, k * 62, 768, 7)
  const side = new Path2D(
    'M -6 -430 L 247 -430 Q 394 -394 353 -233 Q 316 -156 386 -173 C 266 -158 287 126 398 148 Q 343 143 365 229 Q 402 366 242 427 L -6 427 Z',
  )
  const f = new Path2D('M 246 -108 C 338 -174 198 144 285 115 C 227 140 353 -203 246 -108 Z')
  const pulse = 0.5 + 0.5 * Math.cos(age * 4)
  for (const sign of [-1, 1]) {
    ctx.save()
    ctx.scale(sign, 1)
    ctx.fillStyle = '#801910'
    ctx.fill(side)
    ctx.scale(0.97, 1)
    ctx.fillStyle = '#eb381b'
    ctx.fill(side)
    ctx.scale(0.97, 1)
    ctx.fillStyle = red
    ctx.fill(side)
    ctx.fillStyle = '#390e0b'
    ctx.fill(f)
    circle(ctx, 246, -108, 16, '#390e0b')
    circle(ctx, 285, 115, 16, '#390e0b')
    ctx.restore()
  }
  ctx.fillStyle = '#331a19'
  ctx.beginPath()
  ctx.moveTo(-96, -400)
  ctx.lineTo(96, -400)
  ctx.lineTo(119, -198)
  ctx.lineTo(-119, -198)
  ctx.fill()
  ctx.fillRect(-111, 296, 222, 128)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 49
    const active = [0, 3, 2, 1][line % 4] === i
    ctx.strokeStyle = active ? paper : '#f1be7a'
    ctx.lineWidth = active ? 7 : 3
    ctx.beginPath()
    ctx.moveTo(x, -394)
    ctx.quadraticCurveTo(x + (active ? Math.sin(seconds * 8) * 7 : 0), -202, x, -146)
    ctx.moveTo(x, 148)
    ctx.lineTo(x, 400)
    ctx.stroke()
    circle(ctx, x, 327, 12, '#b77632')
    circle(ctx, x, 327, 6, paper)
    if (active) circle(ctx, x, -150, 8 + pulse * 4, paper)
  }
  ctx.fillStyle = '#ffd176'
  ctx.fillRect(-187, -145, 374, 8)
  ctx.fillRect(-187, 138, 374, 8)
  const parts = words.split(' '),
    end = parts.pop()!
  type(ctx, parts.join(' '), -31, 67, paper, 436)
  type(ctx, end, 92, 141, paper, 438)
}

// On “After you” the two outside glasses answer. The third glass gets the punch line.
function napkin(ctx: Context, words: string, seconds: number, age: number, line: number) {
  ctx.fillStyle = paper
  ctx.fillRect(-384, -384, 768, 768)
  ctx.save()
  ctx.rotate(-0.044)
  ctx.fillStyle = '#d5b98c'
  ctx.fillRect(-348, -339, 711, 713)
  ctx.fillStyle = red
  ctx.fillRect(-355, -353, 710, 706)
  ctx.fillStyle = '#ffb28120'
  for (let j = -348; j < 350; j += 9) {
    ctx.fillRect(j, -352, 1.3, 704)
    ctx.fillRect(-354, j, 708, 1.3)
  }
  ctx.strokeStyle = '#ffc0a0'
  ctx.lineWidth = 3
  ctx.setLineDash([10, 7])
  for (const margin of [329, 319]) ctx.strokeRect(-margin, -margin, margin * 2, margin * 2)
  ctx.restore()
  const chosen = [0, 2, 1, 3, 1, 3][line % 6]
  for (let i = 0; i < 3; i++) {
    ctx.save()
    ctx.translate((i - 1) * 168, -178)
    const active = chosen === 3 || chosen === i
    const glass = new Path2D('M -58 -72 L 58 -72 L 46 79 Q 45 86 36 86 L -36 86 Q -45 86 -46 79 Z')
    ctx.save()
    ctx.clip(glass)
    ctx.fillStyle = '#ef7856'
    ctx.fillRect(-58, -72, 116, 165)
    ctx.fillStyle = active ? '#75dcd3' : '#f0ad74'
    const level = active ? 32 - 78 * Math.min(age / 0.53, 1) : 35
    const wobble = 6 * Math.sin(seconds * 3 + i * 2)
    ctx.beginPath()
    ctx.moveTo(-68, level)
    ctx.bezierCurveTo(-20, level + wobble * 2, 36, level - wobble * 2, 68, level)
    ctx.lineTo(68, 82)
    ctx.lineTo(-68, 82)
    ctx.fill()
    ctx.restore()
    ctx.lineWidth = 7
    ctx.lineJoin = 'round'
    ctx.strokeStyle = paper
    ctx.stroke(glass)
    ctx.fillStyle = paper
    ctx.fillRect(-37, -52, 7, 62)
    if (active) {
      ctx.translate(42, -86)
      ctx.rotate(0.14 * Math.sin(seconds * 2))
      type(ctx, '✦', 13, 51, paper, 50)
    }
    ctx.restore()
  }
  const parts = words.split(' '),
    last = parts.pop()!
  type(ctx, parts.join(' '), 32, 80, paper, 551)
  type(ctx, last, 168, 154, paper, 562)
  ctx.fillStyle = paper
  ctx.fillRect(-62, 207, 124, 4)
  type(ctx, 'T H', 273, 43, paper, 146, 'Georgia, serif')
}

// A poolside Western. Two glances on the last chorus, then a third on the lyric.
function cowboy(ctx: Context, words: string, seconds: number, age: number, line: number) {
  ctx.fillStyle = deep
  ctx.fillRect(-384, -384, 768, 768)
  ctx.save()
  const sky = ctx.createLinearGradient(0, -362, 0, -46)
  sky.addColorStop(0, '#e75c35')
  sky.addColorStop(1, '#ffcc78')
  ctx.fillStyle = sky
  ctx.fillRect(-362, -362, 724, 318)
  const sunset = -218 + 24 * Math.min(seconds / 12, 1)
  circle(ctx, 0, sunset, 120, paper)
  for (let n = 0; n < 6; n++) {
    ctx.fillStyle = sky
    ctx.fillRect(-123, sunset + 12 + n * 18, 246, 3 + n)
  }
  ctx.fillStyle = '#a9341c'
  ctx.fill(
    new Path2D(
      'M-362 -44 V-151 L-289 -185 L-265 -272 L-205 -272 L-190 -188 L-143 -164 L-85 -112 L125 -116 L195 -179 L212 -238 L261 -238 L273 -190 L362 -148 V-44Z',
    ),
  )
  ctx.fillStyle = deep
  ctx.fill(new Path2D('M-362 -40 V-119 L-211 -86 L-70 -109 L92 -101 L242 -129 L362 -146 V-40Z'))
  // Tip the brim on the retort and let the crown settle into the horizon.
  ctx.translate(0, -178)
  ctx.rotate(-0.085 + (line === 1 ? 0.38 : 0.17) * Math.exp(-3.5 * age) + 0.036 * Math.sin(seconds * 2.8))
  const hat = new Path2D(
    'M-155 -8 Q-149 -30 -84 -2 L-67 -81 Q-60 -111 -20 -96 Q0 -87 23 -99 Q65 -113 71 -78 L85 -3 Q150 -32 157 -7 C157 46 79 51 0 45 C-90 55 -158 29 -155 -8Z',
  )
  ctx.lineJoin = 'round'
  ctx.strokeStyle = paper
  ctx.lineWidth = 11
  ctx.stroke(hat)
  ctx.fillStyle = red
  ctx.fill(hat)
  ctx.fillStyle = '#731914'
  ctx.fill(new Path2D('M-79 -24 Q0 -2 80 -24 L85 -3 Q0 21 -84 -2Z'))
  ctx.fill(new Path2D('M-149 -8 Q-97 12 -52 12 Q-128 25 -149 -8 M149 -8 Q97 12 52 12 Q128 25 149 -8'))
  ctx.restore()
  ctx.strokeStyle = paper
  ctx.lineWidth = 4
  ctx.strokeRect(-362, -362, 724, 724)
  const parts = words.split(' '),
    last = parts.pop()!
  const serif = 'Georgia, serif'
  const lift = 9 * Math.exp(-age * 8)
  type(ctx, parts.join(' '), 32 + lift, 68, paper, 630, serif)
  type(ctx, last, 168 + lift, 147, '#ffbe74', 638, serif)
  const count = line === 5 && age > 0.72 ? 3 : line >= 4 ? 2 : 1
  ctx.translate(-96, 0)
  for (let i = -1; i <= 1; i++) {
    const lit = i < count - 1
    type(ctx, '✦', 281, lit ? 70 : 45, lit ? '#ffbc6c' : '#487379', 60, serif)
    ctx.translate(96, 0)
  }
}

// The sun slips across two lenses as he checks one side, then the other.
function shades(ctx: Context, words: string, seconds: number, age: number, line: number) {
  const sky = ctx.createLinearGradient(0, -384, 0, 384)
  sky.addColorStop(0, '#9f324e')
  sky.addColorStop(.43, '#ff9c89')
  sky.addColorStop(.44, '#ec6178')
  sky.addColorStop(1, '#601941')
  ctx.fillStyle = sky
  ctx.fillRect(-384, -384, 768, 768)
  circle(ctx, 0, -202, 122, '#ffdc95')
  ctx.fillStyle = '#ffcfa5'
  for (let i = 0; i < 12; i++) {
    const shift = Math.sin(i * 5 + seconds * 2) * 48
    ctx.fillRect(shift - 130, -68 + i * 11, 260, 3)
  }
  ctx.save()
  const side = line === 0 ? -1 : line === 1 ? 1 : 0
  ctx.translate(side * 20, -134)
  ctx.rotate(side * .094 + Math.sin(seconds * 1.8) * .04)
  ctx.fillStyle = '#23132c'
  ctx.fillRect(-48, -62, 96, 31)
  for (const sign of [-1, 1]) {
    ctx.save()
    ctx.scale(sign, 1)
    const lens = new Path2D('M24 -59 Q26 -97 162 -94 L300 -79 Q319 -73 304 -3 C284 153 55 126 24 -59Z')
    ctx.fillStyle = '#241934'
    ctx.fill(lens)
    ctx.strokeStyle = '#351227'
    ctx.lineWidth = 32
    ctx.stroke(lens)
    ctx.strokeStyle = '#ef3132'
    ctx.lineWidth = 12
    ctx.stroke(lens)
    ctx.clip(lens)
    circle(ctx, 84 + sign * 44 * Math.sin(seconds * .9), -34, 47, side === sign ? paper : '#ff8b70')
    ctx.fillStyle = '#9c315c'
    for (let i = 0; i < 7; i++) ctx.fillRect(0, -5 + i * 14, 310, 6)
    ctx.fillStyle = '#fff6e456'
    ctx.transform(1, 0, -.36, 1, 0, 0)
    const x = 125 + Math.min(age, .66) * 192
    ctx.fillRect(x, -128, 34, 260)
    ctx.fillRect(x + 46, -128, 9, 260)
    ctx.restore()
  }
  ctx.restore()
  const [lead, reply] = words.split(' (')
  type(ctx, lead, reply ? 155 : 210, 104, paper)
  if (reply) type(ctx, '(' + reply, 274, 88, '#ffbc92')
}

function ice(ctx: Context, words: string, seconds: number, age: number, line: number) {
  ctx.fillStyle = deep
  ctx.fillRect(-384, -384, 768, 768)
  ctx.fillStyle = '#042833'
  ctx.fillRect(-303, -384, 606, 478)
  ctx.fillStyle = '#f2c886'
  ctx.fillRect(-218, -355, 436, 11)
  ctx.fillStyle = '#790f19'
  ctx.beginPath()
  ctx.ellipse(0, 43, 281, 79, 0, 0, tau)
  ctx.fill()
  const drop = Math.min(1, age / .48)
  ctx.save()
  const counting = line >= 2
  ctx.translate(counting ? (line % 2 ? -1 : 1) * 215 : 0, -201 + drop * drop * 229)
  if (counting) ctx.scale(.57, .57)
  ctx.rotate(.25 + drop * .58 + line * 1.4)
  ctx.fillStyle = '#64ccdb'
  ctx.fillRect(-64, -64, 128, 128)
  ctx.strokeStyle = '#c3ffff'
  ctx.lineWidth = 9
  ctx.strokeRect(-64, -64, 128, 128)
  ctx.fillStyle = '#c3ffff'
  ctx.fillRect(-46, -47, 58, 11)
  ctx.restore()
  ctx.fillStyle = red
  ctx.fill(new Path2D('M-281 43 Q0 181 281 43 L232 320 Q0 380 -232 320Z'))
  ctx.strokeStyle = '#fe947c'
  ctx.lineWidth = 13
  ctx.stroke(new Path2D('M-281 42 Q0 184 281 42'))
  if (line < 2) {
    type(ctx, words, 225, 70, paper, 456)
  } else {
    const count = [10, 10, 10, 10, 8, 6, 4, 2, 1][line] ?? 1
    const digit = count > 2 && age > .39 ? count - 1 : count
    type(ctx, String(digit).padStart(2, '0'), -72, 204, paper, 265, 'Menlo, monospace')
    type(ctx, words, 231, 77, paper, 446)
  }
}

function tape(ctx: Context, words: string, seconds: number, age: number, line: number) {
  ctx.fillStyle = '#f1b95c'
  ctx.fillRect(-384, -384, 768, 768)
  ctx.fillStyle = deep
  ctx.fillRect(-280, -328, 560, 158)
  ctx.fillStyle = '#f1b95c'
  ctx.fillRect(-248, -297, 496, 99)
  ctx.fillStyle = red
  ctx.fillRect(-365, -233, 730, 482)
  ctx.fillStyle = paper
  ctx.fillRect(-340, -203, 680, 180)
  const parts = words.split(' ')
  const last = parts.pop()!
  type(ctx, parts.join(' '), -132, 64, deep, 623)
  type(ctx, last, parts.length ? -48 : -77, 91, deep, 628)
  for (const side of [-1, 1]) {
    const x = side * 218
    const live = side === 1 || line >= 2
    circle(ctx, x, 113, 115, '#841316')
    circle(ctx, x, 113, 103, deep)
    for (let j = 1; j <= 6; j++) {
      ctx.strokeStyle = live ? '#659896' : '#24494c'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(x, 113, j * 15 + (live ? Math.sin(seconds * 12 - j) * 3 : 0), 0, tau)
      ctx.stroke()
    }
    circle(ctx, x, 113, 39 + (live ? 9 * Math.exp(-age * 6) : 0), live ? paper : '#002832')
    circle(ctx, x, 295, 10, live ? red : deep)
  }
  ctx.fillStyle = deep
  ctx.fillRect(-89, 49, 178, 114)
  for (const s of [-1, 1]) {
    ctx.save()
    ctx.translate(s * 43, 106)
    ctx.rotate(-seconds * 2)
    circle(ctx, 0, 0, 26, paper)
    for (let k = 0; k < 3; k++) {
      ctx.rotate(tau / 3)
      circle(ctx, 0, 13, 5, deep)
    }
    ctx.restore()
  }
}

function bell(ctx: Context, words: string, seconds: number, age: number, line: number) {
  ctx.fillStyle = paper
  ctx.fillRect(-384, -384, 768, 768)
  type(ctx, 'MOTEL 419', -285, 65, deep, 531, 'Georgia, serif')
  ctx.save()
  ctx.translate(0, -58)
  ctx.fillStyle = deep
  ctx.fillRect(-10, -118, 20, 65)
  ctx.fillRect(-55, -131 + 24 * Math.exp(-age * 8), 110, 24)
  ctx.fillStyle = red
  ctx.fill(new Path2D('M-204 85 A204 178 0 0 1 204 85 Z'))
  ctx.fillStyle = deep
  ctx.fillRect(-232, 84, 464, 25)
  ctx.restore()
  type(ctx, '6:03', -17, 84, paper, 272, 'Georgia, serif')
  type(ctx, words, 191, 92, deep)
  // Eight hits starting at 119.16. The voice takes the ninth at 122.316.
  const hits = Math.max(0, Math.min(8, 1 + Math.floor((age - .868) / .4)))
  const beats = line === 0 ? 0 : line === 1 ? hits : 9
  for (let i = 0; i < 9; i++) circle(ctx, (i - 4) * 74, 295, i === 8 ? 23 : 16, i < beats ? red : '#d7bf98')
}

const prints = { tag, dial, strings, napkin, cowboy, shades, ice, tape, bell }
export type PrintKind = keyof typeof prints

export default function LyricPrint({
  kind,
  from,
  length,
  lines,
  start,
  time,
  audio,
  playing,
  still,
}: {
  kind: PrintKind
  from: number
  length: number
  lines: Line[]
  start: number
  time: number
  audio: RefObject<HTMLAudioElement | null>
  playing: boolean
  still: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useLayoutEffect(() => {
    const sheet = canvas.current!
    const ctx = sheet.getContext('2d')
    if (!ctx) return
    const cues = lines.filter((row) => row.at - start >= from - 0.025 && row.at - start < from + length)
    if (!cues.length) return
    let frame = 0
    const moving = playing && !still
    const draw = () => {
      const t = moving ? (audio.current?.currentTime ?? time) : time
      const n = cues.reduce((current, row, i) => (row.at <= t + start + 0.025 ? i : current), 0)
      const line = cues[n]
      const age = Math.max(0, t + start - line.at)
      const next = cues[n + 1]
      const edge = Math.min(n ? age : 1, next ? Math.max(0, next.at - t - start) : 1)
      ctx.save()
      ctx.translate(384, 384)
      const render = prints[kind]
      const phase = kind === 'tag' ? edge : age
      render(ctx, line.sung === 'zh' ? line.cn : line.en, still ? 0 : t - from, still ? 1 : phase, n)
      ctx.restore()
      if (moving) frame = requestAnimationFrame(draw)
    }
    draw()
    // A paused seek still needs one texture upload in WebGL and Album mode.
    sheet.dispatchEvent(new Event('lyricframe', { bubbles: true }))
    return () => cancelAnimationFrame(frame)
  }, [audio, from, kind, length, lines, playing, start, still, time])
  return (
    <div className="visual" aria-hidden="true">
      <canvas className="lyric-art" width="768" height="768" ref={canvas} />
    </div>
  )
}
