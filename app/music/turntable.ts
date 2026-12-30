import * as T from 'three'
import { print } from './vinylPrint'
import { block, contact, decal, drum, group, metal, paint, piece, rim } from './motelParts'

export const spindle = new T.Vector3(-0.328, 0.035, 0.443)
const pivot = new T.Vector3(0.959, 0.601, 0.603)
const armLength = 1.46
const reach = Math.hypot(pivot.x - spindle.x, pivot.y - spindle.y)
const bearing = Math.atan2(spindle.y - pivot.y, spindle.x - pivot.x)
const rest = -1.51

// The stylus follows a circular arc around its bearing. Intersect the arc with each groove.
function groove(progress: number) {
  const radius = 0.895 - 0.35 * progress
  return bearing + Math.acos((reach * reach + armLength * armLength - radius * radius) / (2 * reach * armLength))
}

function inscription(label: string, color: string, size: number) {
  const { ctx, texture } = print(640, 112)
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.font = 'bold ' + size + 'px Helvetica, Arial, sans-serif'
  ctx.fillText(label, 320, 56 + size * 0.33, 603)
  return texture
}

function plinth(base: T.Group, alloy: T.Material, black: T.Material) {
  const ivory = paint(0xf8f4ee, 0.085)
  const bone = paint(0xd4ccb9)
  contact(base, 0.03, -0.04, 0.002, 3.07, 2.39, 0.54)
  for (const x of [-1.27, 1.27])
    for (const y of [-0.955, 0.955]) {
      drum(base, black, x, y, 0.052, 0.155, 0.095)
      drum(base, alloy, x, y, 0.09, 0.157, 0.036)
    }
  block(base, black, 0, 0, 0.13, 2.995, 2.27, 0.103, 0.042)
  block(base, bone, 0, 0, 0.192, 3.05, 2.34, 0.103, 0.046)
  block(base, alloy, 0, 0, 0.213, 3.045, 2.338, 0.016, 0.008)
  block(base, ivory, 0, 0, 0.256, 3.06, 2.35, 0.105, 0.05)
  for (const x of [-1.39, 1.39])
    for (const y of [-1.04, 1.04]) {
      drum(base, alloy, x, y, 0.31, 0.023, 0.004)
      block(base, black, x, y, 0.313, 0.027, 0.004, 0.002).rotation.z = x * y
    }
  const red = paint(0xc41910, 0.01)
  block(base, red, -1.146, 0.96, 0.314, 0.48, 0.167, 0.014, 0.007)
  decal(base, inscription('TAO HAI', '#fffae9', 93), -1.146, 0.96, 0.322, 0.522, 0.137)
  decal(base, inscription('TH–01', '#302a26', 93), 1.085, -0.972, 0.31, 0.477, 0.104)
  decal(base, inscription('DIRECT  DRIVE', '#302a26', 58), 1.085, -1.056, 0.31, 0.44, 0.078)
  decal(base, inscription('33⅓   •   STEREO', '#514d47', 63), -1.155, -1.028, 0.31, 0.393, 0.077)

  // Raised acrylic dust cover, with bevels, side lips, hinge pins and a narrow light reflection.
  const glass = new T.MeshPhongMaterial({
    color: 0xb9e6eb,
    transparent: true,
    opacity: 0.085,
    shininess: 91,
    specular: 0xffffff,
    depthWrite: false,
    side: T.DoubleSide,
  })
  const edge = new T.MeshBasicMaterial({ color: 0xd9f5ff, transparent: true, opacity: 0.54, depthWrite: false })
  for (const x of [-1.05, 1.05]) {
    block(base, black, x, 1.124, 0.348, 0.29, 0.096, 0.103, 0.013)
    drum(base, alloy, x, 1.131, 0.397, 0.058, 0.247).rotation.y = Math.PI / 2
  }
  const lid = group(base, 0, 1.131, 0.396)
  lid.rotation.x = 1.39
  block(lid, glass, 0, 1.117, 0, 2.99, 2.235, 0.024, 0.012)
  for (const side of [-1, 1]) {
    block(lid, glass, side * 1.482, 1.117, 0.126, 0.021, 2.232, 0.268)
    block(lid, edge, side * 1.491, 1.118, 0, 0.012, 2.236, 0.015)
    block(lid, edge, side * 1.491, 1.118, 0.258, 0.009, 2.236, 0.012)
    block(lid, edge, 0, side === 1 ? 2.233 : 0, 0, 2.987, 0.014, 0.024)
  }
  block(lid, glass, 0, 2.227, 0.132, 2.976, 0.022, 0.266)
  block(lid, edge, 0, 2.234, 0.26, 2.981, 0.014, 0.015)
}

function platter(base: T.Group, alloy: T.Material, black: T.Material) {
  contact(base, spindle.x, spindle.y, 0.31, 2.076, 2.076, 0.55, true)
  const plate = group(base, spindle.x, spindle.y, 0)
  drum(plate, black, 0, 0, 0.327, 1.05, 0.036)
  drum(plate, alloy, 0, 0, 0.37, 1.032, 0.079, 1.018)
  drum(plate, black, 0, 0, 0.374, 1.03, 0.037, 1.024)
  rim(plate, alloy, 0, 0, 0.405, 1.009, 0.012)
  const dots = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.02, 0.014), alloy, 180)
  const transform = new T.Object3D()
  for (let i = 0; i < 180; i++) {
    const a = (i * Math.PI) / 90
    transform.position.set(1.029 * Math.cos(a), 1.029 * Math.sin(a), 0.372)
    transform.rotation.z = a
    transform.updateMatrix()
    dots.setMatrixAt(i, transform.matrix)
  }
  plate.add(dots)
  drum(plate, black, 0, 0, 0.419, 0.994, 0.023)
  rim(plate, alloy, 0, 0, 0.425, 0.987, 0.004)
  drum(plate, alloy, 0, 0, 0.454, 0.021, 0.054)
  piece(plate, new T.SphereGeometry(0.021, 24, 12), alloy, 0, 0, 0.481)
  return plate
}

function controls(base: T.Group, alloy: T.Material, black: T.Material) {
  const red = paint(0xd62513, 0.018)
  const switchBox = group(base, 0.722, -0.975, 0.31)
  block(switchBox, black, 0, 0, 0.006, 0.308, 0.2, 0.022, 0.011)
  block(switchBox, alloy, 0, 0, 0.018, 0.295, 0.186, 0.021, 0.009)
  const rocker = block(switchBox, red, 0, 0, 0.039, 0.266, 0.15, 0.056, 0.018)
  const symbols = print(256, 128)
  const ctx = symbols.ctx
  ctx.fillStyle = 'white'
  ctx.beginPath()
  ctx.moveTo(52, 34)
  ctx.lineTo(52, 94)
  ctx.lineTo(106, 64)
  ctx.fill()
  ctx.fillRect(148, 38, 15, 52)
  ctx.fillRect(178, 38, 15, 52)
  decal(rocker, symbols.texture, 0, 0, 0.029, 0.222, 0.117)
  const lamp = new T.MeshBasicMaterial({ color: 0x661e0e })
  drum(switchBox, black, 0, 0.156, 0.009, 0.024, 0.014)
  drum(switchBox, lamp, 0, 0.156, 0.018, 0.018, 0.014)
  return { rocker, lamp }
}

function pickup(base: T.Group, alloy: T.Material, black: T.Material) {
  const ruby = paint(0xce2016)
  const center = group(base, pivot.x, pivot.y, 0.31)
  contact(center, 0, 0, 0.0008, 0.56, 0.56, 0.4, true)
  drum(center, black, 0, 0, 0.019, 0.269, 0.036)
  drum(center, alloy, 0, 0, 0.057, 0.25, 0.065, 0.227)
  drum(center, black, 0, 0, 0.105, 0.221, 0.046)
  rim(center, alloy, 0, 0, 0.13, 0.208, 0.009)
  drum(center, alloy, 0, 0, 0.164, 0.15, 0.078)
  drum(center, black, 0, 0, 0.221, 0.134, 0.044)
  drum(base, black, 1.29, 0.24, 0.333, 0.093, 0.042)
  drum(base, alloy, 1.29, 0.24, 0.361, 0.081, 0.028)
  drum(base, black, 1.29, 0.24, 0.376, 0.067, 0.012)
  block(base, paint(0xfffff8), 1.32, 0.24, 0.384, 0.063, 0.009, 0.003)
  // Arm cradle and a cueing lever next to the pivot.
  drum(base, black, 1.015, -0.313, 0.418, 0.052, 0.22)
  block(base, black, 1.015, -0.313, 0.536, 0.151, 0.059, 0.032, 0.012)
  for (const x of [0.95, 1.08]) block(base, black, x, -0.313, 0.574, 0.022, 0.042, 0.091, 0.01)
  drum(base, alloy, 1.246, -0.014, 0.384, 0.047, 0.149)
  block(base, alloy, 1.246, -0.105, 0.457, 0.016, 0.212, 0.018, 0.007)
  block(base, black, 1.246, -0.228, 0.457, 0.047, 0.133, 0.039, 0.014)
  const swivel = group(base, pivot.x, pivot.y, pivot.z)
  const tube = group(swivel)
  const shaft = (x: number, y: number, r: number, width: number, mat: T.Material) => {
    const part = drum(tube, mat, x, y, 0, r, width)
    part.rotation.y = Math.PI / 2
    return part
  }
  shaft(-0.212, 0, 0.046, 0.433, alloy)
  shaft(-0.305, 0, 0.108, 0.19, alloy)
  for (let i = 0; i < 7; i++) shaft(-0.387 + i * 0.021, 0, 0.109, 0.007, black)
  shaft(-0.175, 0, 0.112, 0.056, black)
  shaft(-0.151, 0, 0.113, 0.009, alloy)
  const pipe = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0),
    new T.Vector3(0.54, 0, 0),
    new T.Vector3(0.93, -0.017, 0),
    new T.Vector3(1.16, 0.047, 0),
    new T.Vector3(1.36, 0.018, 0),
  ])
  piece(tube, new T.TubeGeometry(pipe, 50, 0.026, 16, false), alloy, 0, 0, 0)
  shaft(0.208, 0, 0.041, 0.12, black)
  shaft(0.263, 0, 0.042, 0.018, alloy)
  drum(swivel, black, 0, 0, 0, 0.129, 0.153)
  drum(swivel, alloy, 0, 0, 0.088, 0.113, 0.038)
  drum(swivel, black, 0, 0, 0.11, 0.087, 0.011)
  drum(swivel, alloy, 0, 0, 0.122, 0.03, 0.016)
  for (const y of [-0.135, 0.135]) drum(swivel, alloy, 0, y, 0, 0.061, 0.055).rotation.x = Math.PI / 2
  const head = group(tube, armLength, 0, 0)
  head.rotation.z = -0.241
  block(head, black, -0.025, 0, -0.01, 0.219, 0.11, 0.079, 0.018)
  block(head, ruby, 0, 0, -0.073, 0.146, 0.086, 0.053, 0.012)
  block(head, ruby, 0.006, 0, 0.033, 0.151, 0.105, 0.015, 0.005)
  for (const y of [-0.026, 0.026]) drum(head, alloy, -0.012, y, 0.044, 0.011, 0.01)
  block(head, alloy, -0.065, 0.092, 0.016, 0.028, 0.117, 0.014, 0.004)
  block(head, black, -0.065, 0.167, 0.016, 0.042, 0.058, 0.022, 0.01)
  // Stylus tip reaches the groove at z = 0.4495.
  drum(head, alloy, 0, 0, -0.1265, 0.002, 0.054, 0.012)
  return { swivel, tube, head }
}

export function makeTH01(parent: T.Group) {
  const base = group(parent)
  base.rotation.z = -0.043
  const alloy = metal()
  const black = paint(0x191a19)
  plinth(base, alloy, black)
  const plate = platter(base, alloy, black)
  const { swivel, tube, head } = pickup(base, alloy, black)
  const { rocker, lamp } = controls(base, alloy, black)
  function pose(spin: number, active: boolean, progress: number, swing: number, down: number) {
    plate.rotation.z = spin
    rocker.rotation.y = active ? -0.18 : 0.18
    lamp.color.setHex(active ? 0xff4420 : 0x581913)
    swivel.rotation.z = T.MathUtils.lerp(rest, groove(progress), swing)
    tube.rotation.y = -(1 - down) * (0.052 + 0.067 * Math.sin(swing * Math.PI))
  }
  function cue(point: T.Vector3) {
    const angle = Math.atan2(point.y - pivot.y, point.x - pivot.x)
    const radius = Math.sqrt(
      reach * reach +
        armLength * armLength -
        2 * reach * armLength * Math.cos(T.MathUtils.clamp(angle, groove(1), groove(0)) - bearing),
    )
    return T.MathUtils.clamp((0.895 - radius) / 0.35, 0, 1)
  }
  return { base, head, pose, cue }
}
