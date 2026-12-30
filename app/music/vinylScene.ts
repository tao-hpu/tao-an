import * as T from 'three'
import { hasRoomImage, type Arrival } from './arrival'
import type { Album } from './Player'
import { makeRecord } from './vinylModel'
import { listeningRoom, type RoomActions } from './listeningRoom'

export type Playback = {
  index: number
  turning: boolean
  open: boolean
  still: boolean
  inCut: boolean
  half: boolean
  room: boolean
  cameraMode: 'fixed' | 'explore' | 'cinematic'
}

const tau = Math.PI * 2
const smooth = (n: number) => n * n * (3 - 2 * n)
const clamp = T.MathUtils.clamp

// Loaded only for the player. The album shelf and non-WebGL fallback share the CSS sleeve.
export function mount(
  canvas: HTMLCanvasElement,
  album: Album,
  images: HTMLImageElement[],
  initial: Playback,
  actions: { current: RoomActions },
  arrival: Arrival,
  fallback: () => void,
) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const record = makeRecord(album, images[0], images.slice(1))
  const { scene, rig, sleeve, vinyl, spot, shade, screen, dispose } = record
  let room: ReturnType<typeof listeningRoom> | undefined
  const camera = new T.PerspectiveCamera(22, 1, .1, 28)
  camera.position.z = 8
  const root = canvas.parentElement!
  let input = initial
  let track = input.index
  vinyl.change(track)
  let slide = input.open ? 1 : .16
  let from = slide, goal = slide, elapsed = 1
  let spin = 0, speed = 0
  let yaw = .29, pitch = -.105, roll = .034
  let targetYaw = yaw, targetPitch = pitch
  let hoverX = 0, hoverY = 0
  let flipFrom = yaw, flipTime = 1
  let frame = 0, last = 0
  let visible = true
  let poolTimer = 0
  let presented = false
  let attempts = 0
  let closing = 0
  let frameDeadline = 0
  let drag: { id: number; x: number; y: number; yaw: number; pitch: number } | null = null

  function wake() {
    if (visible && !frame) frame = requestAnimationFrame(render)
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    const ratio = input.room ? clamp(window.devicePixelRatio, 1, 1.6) : clamp(window.devicePixelRatio, 1.5, 2)
    // Assigning the same canvas dimensions also clears the drawing buffer.
    if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio)
    if (canvas.width !== Math.floor(w * ratio) || canvas.height !== Math.floor(h * ratio)) {
      renderer.setSize(w, h, false)
    }
    camera.aspect = w / h
    wake()
  }

  function render(now: number) {
    frame = 0
    try {
      draw(now)
    } catch (error) {
      console.warn('3D playback unavailable', error)
      fallback()
    }
  }

  function draw(now: number) {
    window.clearTimeout(poolTimer)
    const dt = last ? Math.min((now - last) / 1000, .08) : 1 / 60
    last = now
    const { index, turning, open, still, half, inCut } = input
    if (input.room && room) {
      screen(inCut ? root.querySelector('.visual') : null)
      if (room.render(input, dt)) wake()
      else if (!still) poolTimer = window.setTimeout(wake, 50)
      else last = 0
      if (!presented) {
        // Give the first frame a chance to reach the compositor. Validate the
        // next draw synchronously, before WebGL discards its back buffer.
        attempts++
        if (attempts > 1 && hasRoomImage(renderer.getContext())) {
          presented = true
          window.clearTimeout(frameDeadline)
          arrival.step('Room ready')
          closing = requestAnimationFrame(arrival.close)
        } else if (attempts >= 4) {
          fallback()
        } else {
          wake()
        }
      }
      return
    }
    // Tracks on this side share one pressing. Only the printed artwork changes.
    if (track !== index) {
      track = index
      vinyl.change(track)
    }
    const destination = open ? 1 : .16
    if (goal !== destination) {
      from = slide
      goal = destination
      elapsed = 0
    }
    elapsed = still ? 1 : Math.min(1, elapsed + dt / (goal < from ? .4 : .76))
    slide = T.MathUtils.lerp(from, goal, smooth(elapsed))
    const rolling = turning && open && !still
    speed = still ? 0 : clamp(speed + (rolling ? dt / .52 : -dt / .9), 0, 1)
    spin = (spin - smooth(speed) * dt * tau / 1.8) % tau

    const damp = (value: number, target: number, rate = 10) =>
      still || Math.abs(target - value) < .0002 ? target : T.MathUtils.damp(value, target, rate, dt)
    const aim = targetYaw + (still ? 0 : hoverX)
    const tilt = targetPitch + (still ? 0 : hoverY)
    const angle = half && !still ? .095 : .034
    flipTime = still ? 1 : Math.min(1, flipTime + dt / .84)
    yaw = flipTime < 1 ? T.MathUtils.lerp(flipFrom, aim, smooth(flipTime)) : damp(yaw, aim, drag ? 30 : 9)
    pitch = damp(pitch, tilt, drag ? 30 : 9)
    roll = damp(roll, angle)
    rig.rotation.set(pitch, yaw, roll, 'YXZ')

    // The pressing travels inside the open jacket, with clearance at both seams.
    const gap = 1.73 * slide
    const center = (gap - .04) / 2
    sleeve.group.position.x = -center
    vinyl.group.position.set(gap - center, .011 * Math.sin(Math.PI * slide), 0)
    vinyl.group.rotation.z = spin
    vinyl.gloss.uniforms.mouth.value = 1 - gap
    vinyl.gloss.uniforms.spin.value = spin
    const lift = goal > from ? Math.sin(elapsed * Math.PI) : 0
    rig.position.y = .04 + .069 * lift
    const width = Math.max(3.32 + .82 * slide, (2.58 + .35 * slide) * camera.aspect)
    camera.fov = 360 / Math.PI * Math.atan(width / (2 * camera.position.z * camera.aspect))
    camera.updateProjectionMatrix()
    const cos = Math.cos(yaw), side = Math.abs(cos)
    // Project the two footprints to the same back plane so the shadows never cover the record.
    shade.position.set(-center * cos * 1.36, -1.44, -3)
    shade.scale.set(.93 + 2.46 * side + lift * .33, .33 + lift * .14, 1)
    spot.position.set((gap - center) * cos * 1.36, -1.44, -3)
    spot.scale.set(1.2 + 1.49 * side, .27 + lift * .11, 1)
    spot.material.opacity = slide * (.85 - lift * .32)
    shade.material.opacity = .92 - lift * .28
    screen(inCut ? root.querySelector('.visual') : null)
    renderer.render(scene, camera)
    if (elapsed < 1 || flipTime < 1 || speed || yaw !== aim || pitch !== tilt || roll !== angle || (inCut && turning && !still)) wake()
    else last = 0
  }

  function down(e: PointerEvent) {
    if (input.room) return room?.press(e)
    if (e.button !== 0 || !e.isPrimary || input.still) return
    flipTime = 1
    canvas.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch }
    hoverX = hoverY = 0
    targetYaw = yaw
    targetPitch = pitch
  }
  function move(e: PointerEvent) {
    if (input.room) return room?.move(e)
    if (input.still || !e.isPrimary) return
    const rect = canvas.getBoundingClientRect()
    if (drag) {
      targetYaw = drag.yaw + (e.clientX - drag.x) / rect.width * tau
      targetPitch = clamp(drag.pitch + (e.clientY - drag.y) / rect.height * 1.6, -.55, .55)
    } else if (e.pointerType === 'mouse') {
      hoverX = (.5 - (e.clientX - rect.left) / rect.width) * .38
      hoverY = ((e.clientY - rect.top) / rect.height - .5) * .32
    }
    wake()
  }
  function leave() {
    hoverX = hoverY = 0
    wake()
  }
  function release() {
    if (input.room) room?.release()
    drag = null
    leave()
  }
  function turn(amount: number) {
    flipTime = 1
    targetYaw += amount
    wake()
  }
  function flip() {
    flipFrom = yaw
    flipTime = 0
    targetYaw = Math.round(targetYaw / Math.PI) * Math.PI + Math.PI
    targetPitch = -.04
    wake()
  }
  function reset() {
    flipFrom = yaw
    flipTime = 0
    targetYaw = Math.round(yaw / tau) * tau + .29
    targetPitch = -.105
    wake()
  }
  function up(e: PointerEvent) {
    if (input.room) room?.up(e)
  }
  function key(e: KeyboardEvent) {
    if (input.room) {
      const api = actions.current
      if (e.key === ' ') api.toggle()
      else if (e.key === 'Enter') api.inspect()
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') api.seek(clamp(api.progress() + (e.key === 'ArrowRight' ? 1 : -1)/18,0,1))
      else return
      e.preventDefault()
      return
    }
    if (e.key === 'ArrowLeft') turn(-Math.PI / 8)
    else if (e.key === 'ArrowRight') turn(Math.PI / 8)
    else if (e.key === 'Home') reset()
    else if (e.key === 'Enter' || e.key === ' ') flip()
    else return
    e.preventDefault()
  }

  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerleave', leave)
  canvas.addEventListener('lostpointercapture', release)
  canvas.addEventListener('keydown', key)
  window.addEventListener('blur', release)
  // Refresh the cover even when a seek finishes after the turntable stops.
  root.addEventListener('lyricframe', wake)
  root.addEventListener('seeked', wake, true)
  root.addEventListener('loadeddata', wake, true)
  const captions = new MutationObserver(() => { if (input.inCut) wake() })
  captions.observe(root.querySelector('.vinyl-fallback')!, { childList: true, characterData: true, subtree: true })
  const size = new ResizeObserver(resize)
  const visibility = new IntersectionObserver(entries => {
    // The single canvas can go from hidden to full screen in one batch.
    // The first entry can still be the hidden 0 × 0 layout.
    visible = entries[entries.length - 1].isIntersecting
    if (visible) wake()
    else {
      cancelAnimationFrame(frame)
      last = frame = 0
    }
  })
  size.observe(canvas)
  visibility.observe(canvas)
  resize()

  return {
    flip, reset,
    update(next: Playback) {
      const changeMode = input.room !== next.room
      input = next
      if (changeMode) {
        if (input.room) {
          try {
            room ??= listeningRoom(renderer, album, record, actions, wake)
            room.enter(input, spin)
            if (!presented) {
              arrival.step('Rendering room')
              frameDeadline = window.setTimeout(() => {
                if (!document.hidden) fallback()
              }, 5000)
            }
          } catch (error) {
            console.warn('Could not open Motel 419', error)
            fallback()
            return
          }
        } else {
          window.clearTimeout(frameDeadline)
          spin = room?.leave() ?? spin
          speed = input.turning && !input.still ? 1 : 0
          track = input.index
          vinyl.change(track)
        }
        last = 0
        resize()
      }
      if (next.still && !input.room) release()
      wake()
    },
    destroy() {
      visible = false
      cancelAnimationFrame(closing)
      window.clearTimeout(frameDeadline)
      window.clearTimeout(poolTimer)
      cancelAnimationFrame(frame)
      root.removeEventListener('lyricframe', wake)
      root.removeEventListener('seeked', wake, true)
      root.removeEventListener('loadeddata', wake, true)
      captions.disconnect()
      size.disconnect()
      visibility.disconnect()
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
      canvas.removeEventListener('lostpointercapture', release)
      canvas.removeEventListener('keydown', key)
      window.removeEventListener('blur', release)
      room?.dispose()
      dispose()
      renderer.dispose()
    },
  }
}
