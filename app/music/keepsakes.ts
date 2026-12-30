import * as T from 'three'
import type { Album } from './Player'
import type { RoomActions } from './listeningRoom'
import type { roomSet } from './motel'
import { poolToys } from './poolToys'
import { wallMount } from './motelDetails'
import { violin } from './violin'
import { cowboyHat } from './cowboyHat'
import { glassOfIce, cuffButton, napkin, privacy, sunscreen, shades } from './deskProps'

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
    const hint = track < 0 ? description : description + '  ·  ' + album.tracks[track].title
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
  prop('phone', phone, 'Dial a room', undefined, () => api.current.dial())
  prop('extension', linen.note, 'Call me', undefined, () => api.current.dial())
  prop('sign', sign.root, 'Turn over', undefined, () => {
    flipped = !flipped
  })
  prop('lotion', cream.tube, 'Apply generously.', undefined, () => {
    closed = !closed
  })
  for (const tint of ['amber', 'smoke']) {
    prop(tint, shades(desk, tint === 'amber'), 'Try on sunglasses', undefined, () => {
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
    if (!item) {
      hide()
      return
    }
    const hint = canvas.dataset.shades === name ? 'Take off sunglasses' : item.hint
    if (label.textContent !== hint) label.textContent = hint
    label.hidden = false
    label.style.left = Math.max(12, Math.min(x + 16, canvas.clientWidth - label.offsetWidth - 12)) + 'px'
    label.style.top = Math.max(12, y - 44) + 'px'
  }
  function choose(name: string) {
    const item = items.get(name)
    if (!item) return
    item.act?.()
    if (item.track >= 0) api.current.select(item.track)
  }
  function update(dt: number, still: boolean, time: number) {
    pool.update(time)
    drink.update(time)
    let moving = false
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
    point,
    show,
    hide,
    update,
    leave,
    dispose,
    row: (name: string) => items.get(name)?.track,
  }
}
