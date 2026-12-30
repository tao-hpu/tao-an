import { MathUtils, Vector3 } from 'three'

// Cut between composed shots. Only a short, level slider move happens within a shot.
// Span is expressed in record radii at 16:9. Keep the subject framed on wide screens.
const shots = [
  { x: -0.07, y: 0.41, z: 0.21, yaw: -0.14, pitch: 0.74, span: 11.92, slide: 0.19, push: 0.018 },
  { x: 0.04, y: -0.19, z: 0.46, yaw: 0.52, pitch: 0.54, span: 4.32, slide: -0.09, push: 0.022 },
  { x: 0.21, y: 8.03, z: 0.18, yaw: -0.32, pitch: -0.112, span: 12.12, slide: -0.22, push: 0.015, poolside: true },
  { x: -3.025, y: -0.664, z: 0.18, yaw: 0.17, pitch: 1.01, span: 5.58, slide: 0.1, push: 0.017 },
  { x: -4.98, y: -0.18, z: 2.42, yaw: 1.1, pitch: 0.245, span: 10.92, slide: 0.16, push: 0.015 },
  { x: 0.96, y: 0.02, z: 0.29, yaw: -0.87, pitch: 0.62, span: 7.41, slide: -0.17, push: -0.018 },
]
const art = { x: -2.63, y: 0.11, z: 0.09, yaw: 0.1, pitch: 1.36, span: 5.27, slide: 0.03, push: 0.009 }
const duration = 19

export function filmCamera() {
  let elapsed = 0,
    pending = 0,
    index = 0,
    onSleeve = false
  const target = new Vector3()

  return {
    reset() {
      elapsed = pending = index = 0
      onSleeve = false
    },
    sample(dt: number, aspect: number, visual: boolean) {
      // Avoid cutting back and forth while scrubbing across a chapter boundary.
      pending = visual === onSleeve ? 0 : pending + dt
      if (visual !== onSleeve && (!elapsed || pending > 0.45)) {
        // Hold a dedicated insert for the whole lyric passage, even while paused.
        onSleeve = visual
        elapsed = 0
        if (!visual) index = 1
      }
      elapsed += dt
      if (!onSleeve && !pending && elapsed >= duration) {
        index = (index + 1) % shots.length
        elapsed -= duration
      }
      const shot = onSleeve ? art : shots[index]
      const t = MathUtils.smootherstep(elapsed, 1.2, duration - 1.2)
      const shift = shot.slide * (t - 0.5)
      target.set(shot.x + shift * Math.cos(shot.yaw), shot.y + shift * Math.sin(shot.yaw), shot.z)
      const span = shot.span * Math.max(0.91, (aspect * 9) / 16) * (1 - shot.push * t)
      return { target, span, yaw: shot.yaw, pitch: shot.pitch, poolside: 'poolside' in shot }
    },
  }
}
