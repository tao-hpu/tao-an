import * as T from 'three'
import type { Album } from './Player'
import type { RoomActions } from './listeningRoom'
import type { roomSet } from './motel'
import { poolToys } from './poolToys'
import { wallMount } from './motelDetails'
import { violin } from './violin'
import { cassette, glassesCase, iceBucket, serviceBell } from './finaleProps'
import { cowboyHat } from './cowboyHat'
import { glassOfIce, cuffButton, napkin, privacy, sunscreen, shades } from './deskProps'

function breeze(t: number) {
  return .65 * Math.sin(1.21 * t) + .26 * Math.sin(1.88 * t + .7) + .09 * Math.sin(3.12 * t)
}

// Add each new keepsake with its track slug. Reordering the pressing must not change the story.
export function keepsakes(
  room: ReturnType<typeof roomSet>,
  album: Album,
  canvas: HTMLCanvasElement,
  api: { current: RoomActions },
) {
  const { desk, key, phone } = room
  const left = wallMount(desk, -1),
    right = wallMount(desk, 1)
  const pool = poolToys(desk, right),
    drink = glassOfIce(desk),
    linen = napkin(desk),
    sign = privacy(left),
    cream = sunscreen(desk)
  const items = new Map<string, { hint: string; track: number; act?: () => void }>()
  const objects: T.Object3D[] = []
  function prop(name: string, object: T.Object3D, description: string, slug?: string, act?: () => void) {
    const track = album.tracks.findIndex((t) => t.slug === slug)
    if (slug && track < 0) {
      object.visible = false
      return
    }
    const song = album.tracks[track]
    const action = name === 'hat' && song?.film ? 'Watch official MV' : description
    const hint = song ? action + '  ·  ' + song.title : action
    items.set(name, { hint, track, act })
    object.traverse((obj) => {
      if (obj instanceof T.Mesh && !obj.userData.contactShadow) {
        obj.userData.story = name
        objects.push(obj)
      }
    })
  }
  let flipped = false,
    reverse = false,
    reveal = false,
    closed = false
  let card = 0,
    tag = 0,
    note = 0,
    lid = 0
  prop('drink', drink.glass, 'On the rocks', 'radio-edit')
  prop('button', cuffButton(desk), 'Nice shirt', 'radio-edit')
  prop('key', key.root, 'Room 419', 'she-did-the-rest', () => {
    reverse = !reverse
  })
  prop('trunks', pool.trunks, 'Lost & found', 'a-little-louder')
  prop('flamingo', pool.flamingo, 'Poolside', 'a-little-louder')
  prop('float', pool.ring, 'Poolside', 'a-little-louder')
  prop('violin', violin(left), 'Red violin', 'wheres-your-friend')
  prop('linen', linen.fold, 'A table by the pool', 'table-for-three', () => {
    reveal = !reveal
  })
  prop('hat', cowboyHat(right), 'Big talk, cowboy', 'off-the-record')
  const bell = serviceBell(desk)
  // A quick tap can begin and end between two frames. Finish the downstroke
  // before releasing the spring, even when selecting the song takes a frame.
  let bellHeld = false, stroke = 1
  function pressBell() {
    bellHeld = true
    stroke = 0
  }
  function releaseBell() {
    bellHeld = false
  }
  prop('case', glassesCase(desk), 'Last light', 'exactly-my-type')
  prop('bucket', iceBucket(desk), 'On my count', 'out-back')
  prop('tape', cassette(desk), 'Left speaker', 'save-me-this-dance')
  prop('bell', bell.root, 'Checking out', 'perfectly-innocent-song')
  prop('phone', phone, 'Dial a room', undefined, () => api.current.dial())
  prop('extension', linen.note, 'Call me', undefined, () => api.current.dial())
  prop('sign', sign.root, 'Turn over', undefined, () => {
    flipped = !flipped
  })
  prop('lotion', cream.tube, 'Apply generously.', undefined, () => {
    closed = !closed
  })
  const smoky = shades(desk, false), amber = shades(desk, true)
  let porcelain = 0
  for (const tint of ['amber', 'smoke']) {
    prop(tint, tint === 'amber' ? amber.frame : smoky.frame, 'Try on sunglasses', undefined, () => {
      if (canvas.dataset.shades === tint) delete canvas.dataset.shades
      else canvas.dataset.shades = tint
    })
  }

  // Wall pieces have local contact shading. The desk sun passes outside this alcove.
  for (const wall of [left, right])
    wall.traverse((object) => {
      object.castShadow = false
    })
  const label = document.createElement('span')
  label.className = 'prop-label'
  label.hidden = true
  canvas.after(label)
  const hide = () => {
    label.hidden = true
  }
  canvas.addEventListener('pointerleave', hide)
  function point(ray: T.Raycaster) {
    return ray.intersectObjects(objects, false)[0]?.object.userData.story as string | undefined
  }
  function show(name: string, x: number, y: number) {
    const item = items.get(name)
    const song = /^\d+$/.test(name) ? album.tracks[Number(name)] : undefined
    if (!item && !song) return hide()
    const seconds = Math.round(song?.length ?? 0)
    const hint = song
      ? song.title + '  ·  ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0')
      : canvas.dataset.shades === name ? 'Take off sunglasses' : item!.hint
    if (label.textContent !== hint) label.textContent = hint
    label.hidden = false
    label.style.left = Math.max(12, Math.min(x + 16, canvas.clientWidth - label.offsetWidth - 12)) + 'px'
    label.style.top = Math.max(12, y - 44) + 'px'
  }
  function choose(name: string) {
    const item = items.get(name)
    if (!item) return
    item.act?.()
    if (name === 'hat' && album.tracks[item.track]?.film) return api.current.watch(item.track)
    if (item.track >= 0) api.current.select(item.track)
  }
  function update(dt: number, still: boolean, time: number, index: number, elapsed: number) {
    const song = album.tracks[index]
    const at = song.recording.previewStart + elapsed
    const pink = song.slug === 'exactly-my-type' && elapsed < 90
      ? T.MathUtils.smootherstep(at, 10.1, 15.4)
      : 0
    porcelain = still ? pink : T.MathUtils.damp(porcelain, pink, 3.2, dt)
    if (Math.abs(porcelain - pink) < .002) porcelain = pink
    room.setPorcelain(porcelain)
    const gleam = !still && pink ? Math.max(0, 1 - Math.abs(at - 15.85) / .72, 1 - Math.abs(at - 18.42) / .52) : 0
    smoky.reflect(gleam)
    const tap = at - 119.16
    const striking = song.slug === 'perfectly-innocent-song' && tap >= 0 && tap < 3.52 && !still
    const beat = striking ? .056 * Math.sin(Math.PI * (tap % .4) / .4) : 0
    const rest = .428
    const wasPressed = stroke < .54
    stroke = still ? 1 : Math.min(bellHeld ? .11 : 1, stroke + dt)
    const rebound = Math.max(0, stroke - .11)
    const depth = stroke <= .11 ? T.MathUtils.smoothstep(stroke, 0, .11)
      : stroke < .54 ? Math.cos(23 * rebound) * Math.exp(-13 * rebound) : 0
    bell.button.position.z = rest - (wasPressed ? .092 * depth : beat)
    room.plant(time, breeze(time))
    pool.update(time, breeze(time - .32))
    const { flamingo, ring } = pool
    room.water.uniforms.bird.value.set(flamingo.position.x, flamingo.position.y, flamingo.rotation.z)
    room.water.uniforms.ring.value.set(ring.position.x, ring.position.y)
    drink.update(time)
    let moving = wasPressed || striking
    function advance(v: number, flip: boolean) {
      const next = Number(flip)
      if (v === next) return v
      moving = true
      return still ? next : T.MathUtils.clamp(v + (flip ? 1 : -1) * dt * 1.98, 0, 1)
    }
    card = advance(card, flipped)
    tag = advance(tag, reverse)
    note = advance(note, reveal)
    lid = advance(lid, closed)
    const smooth = (value: number) => T.MathUtils.smootherstep(value, 0, 1)
    sign.card.rotation.x = Math.PI * smooth(card)
    sign.card.position.z = 0.016 + 0.303 * Math.sin(sign.card.rotation.x)
    key.fob.rotation.x = Math.PI * smooth(tag)
    key.fob.position.z = 0.308 * Math.sin(key.fob.rotation.x)
    linen.fold.position.x = -0.333 * smooth(note)
    linen.shadow.position.x = linen.fold.position.x + 0.02
    linen.fold.position.z = 0.028 * Math.sin(note * Math.PI)
    linen.note.position.x = 0.624 * smooth(note)
    cream.lid.rotation.x = -0.5 * Math.PI * smooth(lid)
    return moving
  }
  function leave() {
    hide()
    delete canvas.dataset.shades
  }
  function dispose() {
    leave()
    canvas.removeEventListener('pointerleave', hide)
    label.remove()
  }
  return {
    choose,
    pressBell, releaseBell,
    point,
    show,
    hide,
    update,
    leave,
    dispose,
    row: (name: string) => items.get(name)?.track,
  }
}
