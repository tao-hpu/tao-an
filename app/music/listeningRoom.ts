import * as T from 'three'
import type { Album } from './Player'
import type { makeRecord } from './vinylModel'
import type { Playback } from './vinylScene'
import { makeTH01, spindle } from './turntable'
import { roomSet } from './motel'
import { contact, wallX } from './motelParts'
import { filmCamera } from './cinematic'
import { keepsakes } from './keepsakes'

export type RoomActions = {
  progress: () => number
  elapsed: () => number
  seek: (progress: number) => void
  toggle: () => void
  select: (index: number, position?: number) => void
  landed: (index: number) => void
  lift: () => void
  inspect: () => void
  watch: (index: number) => void
  stopFilm: () => void
  dial: () => void
}

const clamp = (n: number) => T.MathUtils.clamp(n, 0, 1)
const smooth = (start: number, end: number, n: number) => T.MathUtils.smoothstep(n, start, end)
const tau = 2 * Math.PI

export function listeningRoom(
  renderer: T.WebGLRenderer,
  album: Album,
  record: ReturnType<typeof makeRecord>,
  actions: { current: RoomActions },
  wake: () => void,
) {
  const canvas = renderer.domElement
  const room = roomSet(album)
  const { scene, desk, note, light, water } = room
  const story = keepsakes(room, album, canvas, actions)
  const deck = makeTH01(desk)
  const film = filmCamera()
  let filming = false
  const camera = new T.PerspectiveCamera(23, 1, 0.32, 85)
  const pointer = new T.Vector2()
  const ray = new T.Raycaster()
  const plane = new T.Plane(new T.Vector3(0, 0, 1), -0.458)
  const sleeve = record.sleeve.group.clone()
  const disc = record.vinyl.group.clone()
  for (const obj of [sleeve, disc])
    obj.traverse((mesh) => {
      mesh.castShadow = true
    })
  desk.add(sleeve)
  deck.base.add(disc)
  const home = new T.Vector3(-2.682, 0.15, 0.046)
  const sleeveShadow = contact(desk, home.x + 0.03, home.y - 0.02, 0.003, 2.04, 2.04, 0.29)
  sleeveShadow.rotation.z = 0.103
  const pocket = home.clone().applyAxisAngle(new T.Vector3(0, 0, 1), -deck.base.rotation.z)
  const anchor = new T.Vector3()
  const stylus = new T.Vector3()
  const focus = new T.Vector3(0, 0.107, 0.087)
  const homeTarget = focus.clone()
  const homeElevation = 0.689
  const range = 16.8
  let yaw = 0,
    elevation = homeElevation,
    zoom = 1,
    exploring = false
  let gesture: { x: number; y: number; pan: boolean } | null = null
  function resetCamera() {
    yaw = 0
    elevation = homeElevation
    zoom = 1
    focus.copy(homeTarget)
    gesture = null
    canvas.style.removeProperty('cursor')
  }
  function zoomView(e: WheelEvent) {
    if (!exploring || e.ctrlKey) return
    e.preventDefault()
    const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? canvas.clientHeight : 1)
    const next = T.MathUtils.clamp(zoom * Math.exp(-delta * 0.0014), 1, 2.6)
    if (next === zoom) return
    const rect = canvas.getBoundingClientRect()
    pointer.set((2 * (e.clientX - rect.left)) / rect.width - 1, 1 - (2 * (e.clientY - rect.top)) / rect.height)
    ray.setFromCamera(pointer, camera)
    plane.constant = -focus.z
    if (next === 1) focus.copy(homeTarget)
    else if (next > zoom && ray.ray.intersectPlane(plane, anchor)) {
      focus.lerp(anchor, 1 - zoom / next)
    }
    zoom = next
    limitFocus()
    wake()
  }
  function limitFocus() {
    // Keep the whole desk in reach at close range and the deck in frame at full width.
    const amount = T.MathUtils.smoothstep(zoom, 1, 1.83)
    const maxX = T.MathUtils.lerp(0.72, 4.12, amount)
    focus.x = T.MathUtils.clamp(focus.x, -maxX, maxX)
    focus.y = T.MathUtils.clamp(focus.y, -0.59 - 1.51 * amount, homeTarget.y + 2.82 * amount)
  }
  function dragView(e: PointerEvent) {
    if (!gesture) return
    const dx = (e.clientX - gesture.x) / canvas.clientWidth
    const dy = (e.clientY - gesture.y) / canvas.clientHeight
    gesture.x = e.clientX
    gesture.y = e.clientY
    if (gesture.pan) {
      const sideways = (-dx * 10.78) / zoom
      const forward = (dy * 5) / zoom
      focus.x += sideways * Math.cos(yaw) - forward * Math.sin(yaw)
      focus.y += sideways * Math.sin(yaw) + forward * Math.cos(yaw)
      limitFocus()
    } else {
      yaw = T.MathUtils.clamp(yaw - dx * 1.68, -1.04, 1.04)
      elevation = T.MathUtils.clamp(elevation + dy * 1.17, 0.27, 1.27)
    }
    wake()
  }
  let dragged: number | null = null
  let lastPose = ''
  let selected = -1
  let loaded = 0,
    speed = 0,
    spin = 0
  let swing = 0,
    down = 0,
    distance = 0
  let hover = -1,
    cueing = false
  let first = true
  let pressed: { id: number; target: string; x: number; y: number } | null = null
  // Use a single copy of the record materials in both worlds.
  function enter(input: Playback, angle: number) {
    // A preview already playing in Album mode is on the platter when the room opens.
    spin = angle
    if (input.turning) {
      selected = input.index
      loaded = swing = down = 1
      speed = input.still ? 0 : 1
      distance = (selected + 0.065 + 0.87 * actions.current.progress()) / album.tracks.length
    }
    record.vinyl.change(Math.max(selected, 0))
    canvas.addEventListener('wheel', zoomView, { passive: false })
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = T.PCFSoftShadowMap
    renderer.shadowMap.autoUpdate = false
    renderer.shadowMap.needsUpdate = true
    first = true
  }
  function leave() {
    release()
    canvas.removeEventListener('wheel', zoomView)
    resetCamera()
    exploring = filming = false
    film.reset()
    story.leave()
    renderer.shadowMap.enabled = false
    canvas.style.removeProperty('cursor')
    canvas.removeAttribute('title')
    return spin
  }
  function render(input: Playback, dt: number) {
    const { index, still, turning } = input
    let again = false
    const approach = (v: number, target: number, duration: number) => {
      if (still || Math.abs(v - target) <= dt / duration) return target
      again = true
      return v + (Math.sign(target - v) * dt) / duration
    }
    const follow = (v: number, target: number, rate: number) => {
      if (still || Math.abs(v - target) < 0.0002) return target
      again = true
      return T.MathUtils.damp(v, target, rate, dt)
    }
    // One side, one motor. The preview bands have matching separators on the lacquer.
    const count = album.tracks.length
    const progress = actions.current.progress()
    const target = dragged ?? (index + 0.065 + 0.87 * progress) / count
    const changing = selected !== index
    const rolling = turning && loaded === 1
    speed = approach(speed, rolling && !still ? 1 : 0, rolling ? 0.52 : 0.9)
    spin = (spin - (smooth(0, 1, speed) * dt * tau) / 1.8) % tau
    const engaged = loaded === 1 && (cueing || turning || (progress > 0 && progress < 0.9999))
    const moving = changing || Math.abs(target - distance) > 0.003
    const lowering = rolling && swing === 1 && !cueing && !moving
    down = approach(down, lowering ? 1 : 0, lowering ? 0.14 : 0.104)
    if (down === 0 || engaged) swing = approach(swing, engaged ? 1 : 0, engaged ? 0.315 : 0.26)
    if (down === 0 || !moving) {
      if (changing) {
        selected = index
        record.vinyl.change(index)
      }
      distance = swing === 0 || !moving ? target : follow(distance, target, cueing ? 45 : 18)
    }
    deck.pose(spin, rolling, distance, smooth(0, 1, swing), smooth(0, 1, down))
    loaded = approach(loaded, 1, 0.855)
    // Raise the jacket, clear the spindle, then lower the record vertically onto the mat.
    const lift = 0.557 * smooth(0, 0.21, loaded) * (1 - smooth(0.75, 1, loaded))
    const travel = smooth(0.21, 0.75, loaded)
    const height = 0.557 * smooth(0, 0.21, loaded) - (0.557 + home.z - spindle.z) * smooth(0.75, 1, loaded)
    sleeve.position.copy(home)
    sleeve.position.z += lift
    sleeveShadow.material.opacity = 0.34 - lift * 0.47
    sleeve.rotation.set(0, 0, 0.103)
    disc.position.lerpVectors(pocket, spindle, travel)
    // Leave the pocket parallel to its seams before crossing over to the spindle.
    const alignedY = pocket.y + (disc.position.x - pocket.x) * Math.tan(0.103 - deck.base.rotation.z)
    disc.position.y = T.MathUtils.lerp(alignedY, spindle.y, smooth(0.5, 1, travel))
    disc.position.z = home.z + height
    disc.rotation.set(0, 0, spin + (0.103 - deck.base.rotation.z) * (1 - travel))
    record.vinyl.gloss.uniforms.mouth.value = -2
    record.vinyl.gloss.uniforms.spin.value = spin
    note.draw(index, hover, turning)
    if (!still) water.uniforms.phase.value += dt * 0.45
    const animating = story.update(dt, still, water.uniforms.phase.value / 0.45, index, actions.current.elapsed())
    const movie = input.cameraMode === 'cinematic' && !still
    if (exploring !== (input.cameraMode === 'explore') || filming !== movie) {
      release()
      resetCamera()
      film.reset()
      exploring = input.cameraMode === 'explore'
      filming = movie
      if (filming) {
        canvas.title = 'Exit Cinematic (Esc)'
        canvas.style.cursor = 'pointer'
      } else canvas.removeAttribute('title')
    }
    camera.aspect = canvas.clientWidth / Math.max(1, canvas.clientHeight)
    const shot = filming ? film.sample(dt, camera.aspect, input.inCut) : null
    // Leave headroom for the hat brim and keep the napkin above the transport.
    if (!exploring) {
      homeTarget.set(0, 1.26, 0.24)
      focus.copy(homeTarget)
    }
    const look = shot?.target ?? focus
    const span = shot?.span ?? Math.max(15.12, 8.5 * camera.aspect) / zoom
    const inside = wallX - 1.24
    const eyeDistance = shot?.poolside
      ? 6.06
      : shot
        ? Math.min(
            range,
            (inside - Math.sign(shot.yaw) * look.x) /
              Math.max(0.01, Math.abs(Math.sin(shot.yaw)) * Math.cos(shot.pitch)),
          )
        : range / zoom
    const pitch = shot?.pitch ?? Math.max(elevation, Math.atan(span / (2 * camera.aspect * eyeDistance)) + 0.09)
    const radius = eyeDistance * Math.cos(pitch)
    // Bound the eye itself, including after zoom and pan. A one-sided wall vanishes
    // as soon as the lens crosses it, even if the target is still inside the room.
    const limit = (edge: number) => Math.asin(T.MathUtils.clamp((edge - look.x) / radius, -1, 1))
    yaw = T.MathUtils.clamp(yaw, limit(-inside), limit(inside))
    const azimuth = shot?.yaw ?? yaw
    if (exploring) focus.y = Math.min(focus.y, 1.16 + radius * Math.cos(yaw))
    camera.up.set(0, 0, 1)
    camera.position.set(
      look.x + radius * Math.sin(azimuth),
      look.y - radius * Math.cos(azimuth),
      look.z + eyeDistance * Math.sin(pitch),
    )
    camera.lookAt(look)
    camera.fov = (360 / Math.PI) * Math.atan(span / (2 * camera.aspect * eyeDistance))
    camera.updateProjectionMatrix()
    // The record is circular. Turning the platter alone never changes its shadow.
    const pose = [loaded, swing, down, Math.round(distance * 160), rolling].join()
    if (first || animating || pose !== lastPose) renderer.shadowMap.needsUpdate = true
    lastPose = pose
    first = false
    renderer.render(scene, camera)
    if (down === 1 && rolling && !cueing && !moving) actions.current.landed(index)
    return filming || animating || again || (!still && (changing || speed > 0 || turning))
  }

  function aim(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect()
    pointer.set(((e.clientX - rect.left) / rect.width) * 2 - 1, 1 - ((e.clientY - rect.top) / rect.height) * 2)
    ray.setFromCamera(pointer, camera)
    plane.constant = cueing ? -deck.head.getWorldPosition(stylus).z : -0.458
    ray.ray.intersectPlane(plane, anchor)
    deck.base.worldToLocal(anchor)
    deck.head.getWorldPosition(stylus).project(camera)
    const dx = (stylus.x - pointer.x) * rect.width * 0.5,
      dy = (stylus.y - pointer.y) * rect.height * 0.5
    if (loaded === 1 && Math.hypot(dx, dy) < Math.max(21, rect.width * 0.018)) return 'cue'
    if (Math.abs(anchor.x - 0.722) < 0.19 && Math.abs(anchor.y + 0.966) < 0.165) return 'play'
    if (Math.hypot(anchor.x - spindle.x, anchor.y - spindle.y) < 0.974) return 'play'
    const object = story.point(ray)
    if (object) return object
    if (ray.intersectObject(sleeve, true).length) return 'album'
    const hit = ray.intersectObject(note.sheet)[0]
    if (hit?.uv) {
      const row = note.row(hit.uv)
      if (row >= 0) return String(row)
    }
    return ''
  }

  function press(e: PointerEvent) {
    if (e.button !== 0 || !e.isPrimary) return
    story.hide()
    if (filming) return actions.current.stopFilm()
    const target = aim(e)
    if (!target && !exploring) return
    canvas.setPointerCapture(e.pointerId)
    pressed = { id: e.pointerId, target, x: e.clientX, y: e.clientY }
    if (target === 'bell') story.pressBell()
    cueing = target === 'cue'
    if (cueing) {
      actions.current.lift()
      canvas.style.cursor = 'grabbing'
    } else if (exploring) canvas.style.cursor = 'grabbing'
    wake()
  }
  function move(e: PointerEvent) {
    if (filming || !e.isPrimary) return
    if (!cueing && exploring && pressed) {
      if (!gesture && Math.hypot(pressed.x - e.clientX, pressed.y - e.clientY) > 4) {
        gesture = { x: pressed.x, y: pressed.y, pan: e.shiftKey }
      }
      dragView(e)
      return
    }
    const target = aim(e)
    if (cueing) {
      if (pressed && Math.hypot(pressed.x - e.clientX, pressed.y - e.clientY) > 2) dragged = deck.cue(anchor)
    } else {
      const row = story.row(target) ?? (target && !isNaN(Number(target)) ? Number(target) : -1)
      story.show(target, e.offsetX, e.offsetY)
      if (hover !== row) wake()
      hover = row
      canvas.style.cursor = target === 'cue' ? 'grab' : target ? 'pointer' : exploring ? 'grab' : 'default'
      const hint =
        story.row(target) !== undefined
          ? ''
          : target === 'album'
            ? 'Inspect album'
            : target === 'cue'
              ? 'Drag the stylus to seek'
              : target === 'play'
                ? 'Play / pause'
                : ''
      if (canvas.title !== hint) canvas.title = hint
      return
    }
    wake()
  }
  function up(e: PointerEvent) {
    if (!pressed || pressed.id !== e.pointerId) return
    const { target } = pressed
    if (cueing && dragged !== null) {
      const slot = Math.min(dragged * album.tracks.length, album.tracks.length - 0.0001)
      const track = Math.floor(slot)
      actions.current.select(track, Math.min(0.999, clamp((slot - track - 0.065) / 0.87)))
    }
    if (!gesture && target === aim(e) && Math.hypot(pressed.x - e.clientX, pressed.y - e.clientY) < 8) {
      if (target === 'play') actions.current.toggle()
      if (target === 'album') actions.current.inspect()
      story.choose(target)
      if (target && !isNaN(Number(target))) actions.current.select(Number(target))
    }
    release()
  }
  function release() {
    story.releaseBell()
    story.hide()
    pressed = null
    dragged = null
    gesture = null
    cueing = false
    hover = -1
    canvas.style.removeProperty('cursor')
    wake()
  }
  function dispose() {
    story.dispose()
    canvas.removeEventListener('wheel', zoomView)
    // Clones borrow the album model's buffers and textures. Only their owner disposes them.
    sleeve.removeFromParent()
    disc.removeFromParent()
    scene.traverse((obj) => {
      if (obj instanceof T.LineSegments) {
        obj.geometry.dispose()
        obj.material.dispose()
        return
      }
      if (!(obj instanceof T.Mesh)) return
      if (obj instanceof T.InstancedMesh) obj.dispose()
      obj.geometry.dispose()
      obj.material.map?.dispose()
      obj.material.matcap?.dispose()
      obj.material.dispose()
    })
    light.shadow.dispose()
  }
  return { enter, leave, render, press, move, up, release, dispose }
}
