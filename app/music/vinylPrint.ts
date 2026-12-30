import * as T from 'three'
import type { Album } from './Player'

// The print is generated from the same track list as the player.
export function print(width: number, height = width) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  texture.anisotropy = 4
  return { ctx, texture }
}

const ink = '#c72219'
const stock = '#fff8e9'
const heavy = '"Avenir Next Condensed", Impact, "Arial Narrow", sans-serif'
const mono = 'Menlo, Consolas, monospace'

function text(ctx: CanvasRenderingContext2D, value: string, x: number, y: number, font: string, width?: number) {
  ctx.font = font
  ctx.fillText(value, x, y, width)
}

export function backPrint(album: Album, art: HTMLImageElement[]) {
  const { ctx, texture } = print(1536)
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, 1536, 1536)
  ctx.fillStyle = stock
  const rule = (y: number, height = 3) => ctx.fillRect(84, y, 1368, height)
  text(ctx, 'TAO HAI', 82, 118, '900 66px ' + heavy)
  ctx.textAlign = 'right'
  text(ctx, 'STEREO    33⅓ RPM', 1452, 113, '600 40px ' + mono)
  ctx.textAlign = 'left'
  rule(153, 5)
  ctx.save()
  ctx.font = '900 192px ' + heavy
  ctx.translate(77, 348)
  ctx.scale(1380 / ctx.measureText(album.title).width, 1)
  ctx.fillText(album.title, 0, 0)
  ctx.restore()
  const cell = 1354 / art.length
  const size = Math.min(cell - 12, 438)
  ctx.fillRect(84, 413, 1368, size + 26)
  art.forEach((image, i) => ctx.drawImage(image, 91 + cell * (i + .5) - size / 2, 426, size, size))
  const start = 485 + size
  const step = (1328 - start) / album.tracks.length
  album.tracks.forEach((song, i) => {
    const y = start + step * (i + .5) + Math.min(26, step * .22)
    rule(start + step * i)
    text(ctx, String(i + 1).padStart(2, '0'), 88, y - 5, '500 48px ' + mono)
    text(ctx, song.title, 235, y, '900 ' + Math.min(83, step * .71) + 'px ' + heavy, 956)
    const seconds = Math.round(song.length)
    const length = '0' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
    ctx.textAlign = 'right'
    text(ctx, length, 1450, y - 5, '500 47px ' + mono)
    ctx.textAlign = 'left'
  })
  rule(1328, 5)
  text(ctx, album.tagline, 85, 1450, 'italic 71px Georgia, serif')
  ctx.strokeStyle = stock
  ctx.lineWidth = 5
  for (const radius of [51, 40, 29, 10]) {
    ctx.beginPath()
    ctx.arc(1396, 1425, radius, 0, Math.PI * 2)
    ctx.stroke()
  }
  return texture
}

export function spinePrint(album: Album) {
  const { ctx, texture } = print(2048, 80)
  ctx.fillStyle = ink
  ctx.fillRect(0, 0, 2048, 80)
  ctx.fillStyle = stock
  text(ctx, 'TAO HAI', 66, 60, '900 56px ' + heavy)
  ctx.textAlign = 'center'
  text(ctx, album.title, 1024, 60, '900 56px ' + heavy)
  ctx.textAlign = 'right'
  text(ctx, '33⅓', 1982, 56, 'bold 44px ' + mono)
  return texture
}

export function labelPrint(album: Album, track: number, art: HTMLImageElement, reverse: boolean) {
  const { ctx, texture } = print(512)
  const song = album.tracks[track]
  if (!reverse) {
    // A dedicated print is already centered around the spindle.
    const zoom = !song.label && track === 1 ? 1.14 : 1
    const size = 512 * zoom
    ctx.drawImage(art, 256 - size / 2, zoom === 1 ? 256 - size / 2 : 0, size, size)
  } else {
    ctx.fillStyle = stock
    ctx.fillRect(0, 0, 512, 512)
    ctx.fillStyle = ink
    ctx.fillRect(0, 190, 512, 132)
    ctx.textAlign = 'center'
    text(ctx, 'TAO HAI', 256, 134, '900 83px ' + heavy)
    text(ctx, song.title, 256, 393, '900 50px ' + heavy, 356)
    text(ctx, album.title, 256, 437, 'bold 19px ' + mono)
    ctx.fillStyle = stock
    text(ctx, String(track + 1).padStart(2, '0'), 91, 275, 'bold 53px ' + mono)
    text(ctx, '33⅓', 425, 269, 'bold 36px ' + mono)
  }
  ctx.strokeStyle = '#19120f40'
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(256, 256, 58, 0, Math.PI * 2)
  ctx.stroke()
  return texture
}

// A sparse rotating etching. Specular bands are calculated separately in view space.
export function runout() {
  const { ctx, texture } = print(1024)
  ctx.translate(512, 512)
  ctx.fillStyle = '#fff'
  const lettering = 'T A O   H A I'
  ctx.textAlign = 'center'
  for (let i = 0; i < lettering.length; i++) {
    ctx.save()
    ctx.rotate((i - 6) * .066)
    text(ctx, lettering[i], 0, -238, 'bold 27px ' + mono)
    ctx.restore()
  }
  ctx.lineWidth = 2.3
  ctx.strokeStyle = '#ffffff85'
  for (const [radius, angle, length] of [[464,.14,.26],[460,.15,.09],[353,2.2,.23],[304,5,.14],[396,3.9,.09],[438,1.4,.4]]) {
    ctx.beginPath()
    ctx.arc(0, 0, radius, angle, angle + length)
    ctx.stroke()
  }
  return texture
}
