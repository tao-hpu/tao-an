import * as T from 'three'
import { block, group, drum, piece, paint, metal, contact, randomSource, cm } from './motelParts'
import { print } from './vinylPrint'

function varnish() {
  const { ctx, texture } = print(1024, 512)
  const color = ctx.createRadialGradient(510, 256, 12, 494, 256, 547)
  color.addColorStop(0, '#ed5b20')
  color.addColorStop(0.68, '#c52d0e')
  color.addColorStop(1, '#731105')
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 1024, 512)
  const rnd = randomSource(29)
  for (let j = 0; j < 950; j++) {
    ctx.fillStyle = rnd() > 0.4 ? '#440c001a' : '#ffca7725'
    ctx.fillRect(0, rnd() * 512, 1024, rnd() * 1.3)
  }
  texture.wrapS = texture.wrapT = T.MirroredRepeatWrapping
  texture.repeat.set(0.44, 0.75)
  texture.offset.set(0.5, 0.5)
  return new T.MeshPhongMaterial({
    map: texture,
    emissiveMap: texture,
    emissive: 0x6c5445,
    specular: 0x482820,
    shininess: 23,
  })
}

function outline() {
  const s = new T.Shape()
  s.moveTo(-0.957, 0)
  s.bezierCurveTo(-0.93, 0.47, -0.587, 0.527, -0.324, 0.375)
  s.quadraticCurveTo(-0.238, 0.325, -0.18, 0.401)
  s.bezierCurveTo(-0.216, 0.186, 0.23, 0.188, 0.219, 0.425)
  s.quadraticCurveTo(0.3, 0.359, 0.4, 0.451)
  s.bezierCurveTo(0.75, 0.72, 1.055, 0.478, 1.071, 0)
  s.bezierCurveTo(1.055, -0.478, 0.75, -0.72, 0.4, -0.451)
  s.quadraticCurveTo(0.3, -0.359, 0.219, -0.425)
  s.bezierCurveTo(0.23, -0.188, -0.216, -0.186, -0.18, -0.401)
  s.quadraticCurveTo(-0.238, -0.325, -0.324, -0.375)
  s.bezierCurveTo(-0.587, -0.527, -0.93, -0.47, -0.957, 0)
  return s
}

export function violin(parent: T.Group) {
  // Hang the neck from a padded two-prong holder, with a separate brass peg for the bow.
  const rack = group(parent, -0.11, cm(28.8), 0.002)
  // The outline includes the neck and scroll. The bow has its own length.
  const inst = group(rack, 0, 0, 0.13)
  inst.scale.set(cm(59) / 3.17, cm(20.8) / 1.1, cm(6.1) / 0.35)
  inst.rotation.z = -Math.PI / 2
  const ebony = paint(0x1b1513, 0.125),
    rosewood = paint(0x6d1d0c),
    maple = paint(0xe4aa62)
  const chrome = metal(),
    brass = metal(true),
    top = varnish()
  const pad = paint(0x271d16)
  block(rack, rosewood, 0, 1.816, 0.048, 0.75, 0.21, 0.084, 0.022)
  for (const x of [-0.127, 0.127]) {
    drum(rack, brass, x, 1.816, 0.22, 0.04, 0.33)
    drum(rack, pad, x, 1.816, 0.337, 0.042, 0.168)
    drum(rack, brass, x, 1.816, 0.423, 0.054, 0.03)
  }
  drum(rack, brass, 0.663, 2.639, 0.094, 0.079, 0.192)
  drum(rack, brass, 0.663, 2.639, 0.19, 0.043, 0.08)
  contact(rack, 0, -0.052, 0.001, 1.26, 2.36, 0.37, true)
  contact(rack, 0, 1.61, 0.001, 0.24, 1.4, 0.31)
  const shape = outline()
  const extrude = (s: T.Shape, z: number, d: number, mat: T.Material, edge = 0.01) =>
    piece(
      inst,
      new T.ExtrudeGeometry(s, { depth: d, bevelThickness: edge, bevelSize: edge, bevelSegments: 2 }),
      mat,
      0,
      0,
      z,
    )
  extrude(shape, 0.014, 0.16, rosewood).scale.set(0.977, 0.967, 1)
  extrude(shape, 0, 0.013, top)
  extrude(shape, 0.172, 0.026, top)
  const loop = shape.getSpacedPoints(158).map((p) => new T.Vector3(p.x * 0.977, p.y * 0.951, 0))
  piece(inst, new T.TubeGeometry(new T.CatmullRomCurve3(loop), 172, 0.007, 5, true), ebony, 0, 0, 0.209)
  // Raised bridge, paired sound holes, ebony fingerboard and fine tuners.
  for (const sign of [-1, 1]) {
    const path = [
      [-0.065, 0.169],
      [-0.087, 0.143],
      [-0.045, 0.131],
      [0.075, 0.179],
      [0.203, 0.226],
      [0.232, 0.208],
      [0.208, 0.183],
    ]
    const points = path.map(([x, y]) => new T.Vector3(x, y * sign, 0.211))
    piece(inst, new T.TubeGeometry(new T.CatmullRomCurve3(points), 28, 0.013, 6, false), ebony, 0, 0, 0)
    for (const p of [points[0], points[6]]) drum(inst, ebony, p.x, p.y, 0.211, 0.025, 0.007)
    block(inst, maple, 0.09, sign * 0.098, 0.248, 0.042, 0.055, 0.084, 0.005)
  }
  block(inst, maple, 0.09, 0, 0.299, 0.035, 0.287, 0.051, 0.008)
  block(inst, rosewood, -1.236, 0, 0.172, 0.735, 0.158, 0.087, 0.024)
  const board = new T.Shape()
  board.moveTo(-1.601, -0.061)
  board.lineTo(-0.215, -0.131)
  board.lineTo(-0.215, 0.131)
  board.lineTo(-1.601, 0.061)
  extrude(board, 0.249, 0.039, ebony).rotation.y = -0.043
  block(inst, ebony, -1.571, 0, 0.246, 0.034, 0.163, 0.052, 0.006)
  for (let j = 0; j < 4; j++) {
    const sign = j % 2 === 0 ? 1 : -1
    const x = -1.64 - j * 0.079
    drum(inst, ebony, x, 0, 0.195, 0.017, 0.286).rotation.x = Math.PI / 2
    drum(inst, ebony, x, sign * 0.156, 0.195, 0.054, 0.032).rotation.x = Math.PI / 2
    drum(inst, brass, x, sign * 0.134, 0.195, 0.025, 0.012).rotation.x = Math.PI / 2
  }
  block(inst, rosewood, -1.777, 0, 0.197, 0.384, 0.127, 0.102, 0.025)
  drum(inst, top, -1.978, 0, 0.18, 0.118, 0.159).rotation.x = Math.PI / 2
  for (const side of [-1, 1])
    drum(inst, rosewood, -1.978, side * 0.087, 0.18, 0.062, 0.018).rotation.x = Math.PI / 2
  const tail = new T.Shape()
  tail.moveTo(0.402, -0.117)
  tail.lineTo(0.402, 0.117)
  tail.quadraticCurveTo(0.672, 0.054, 1.013, 0.046)
  tail.lineTo(1.013, -0.046)
  tail.quadraticCurveTo(0.672, -0.054, 0.402, -0.117)
  extrude(tail, 0.276, 0.036, ebony).rotation.y = 0.068
  const rest = piece(inst, new T.SphereGeometry(1, 32, 16), ebony, 0.834, -0.274, 0.249)
  rest.scale.set(0.197, 0.165, 0.041)
  rest.rotation.z = -0.43
  for (let j = 0; j < 4; j++) {
    const y = (j - 1.5) * 0.045
    const path = new T.CurvePath<T.Vector3>()
    const nodes = [
      [-1.57, y * 0.65, 0.273],
      [0.087, y, 0.329],
      [0.436, y * 1.1, 0.299],
    ].map((v) => new T.Vector3(...v))
    path.add(new T.LineCurve3(nodes[0], nodes[1]))
    path.add(new T.LineCurve3(nodes[1], nodes[2]))
    piece(inst, new T.TubeGeometry(path, 54, 0.0046, 5, false), j > 1 ? chrome : brass, 0, 0, 0)
    drum(inst, chrome, 0.444, y * 1.1, 0.297, 0.013, 0.029)
  }
  const bow = group(rack, 0.971, 0.577, 0.154)
  bow.scale.x = cm(74) / 3.46
  bow.rotation.z = -Math.PI / 2 + 0.158
  block(bow, rosewood, 0, 0, 0, 3.46, 0.025, 0.027, 0.008)
  block(bow, maple, 0.08, 0.052, 0, 3.23, 0.019, 0.025)
  block(bow, ebony, -1.55, 0.025, 0, 0.257, 0.079, 0.059, 0.009)
  block(bow, chrome, -1.417, 0.026, 0, 0.048, 0.081, 0.054)
  block(bow, rosewood, 1.696, 0.024, 0, 0.072, 0.09, 0.041, 0.006)
  return rack
}
