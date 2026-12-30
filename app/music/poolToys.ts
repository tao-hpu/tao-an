import * as T from 'three'
import { group, piece, paint, contact, drum, metal, cm, randomSource } from './motelParts'
import { print } from './vinylPrint'

type XYZ = [number, number, number]
const tau = Math.PI * 2
function bulge(parent: T.Object3D, mat: T.Material, at: XYZ, size: XYZ) {
  const obj = piece(parent, new T.SphereGeometry(1, 30, 18), mat, ...at)
  obj.scale.set(...size)
  return obj
}

// A swept, tapered section is used for the inflatable bird's neck and beak.
function sweep(parent: T.Group, material: T.Material, points: XYZ[], radii: number[]) {
  const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)))
  const path = new T.TubeGeometry(curve, 40, 1, 24, false)
  const v = path.attributes.position
  const point = new T.Vector3(),
    p = new T.Vector3()
  for (let k = 0; k <= 40; k++) {
    curve.getPointAt(k / 40, point)
    const t = (k / 40) * (radii.length - 1),
      a = Math.floor(t)
    const r = T.MathUtils.lerp(radii[a], radii[Math.min(radii.length - 1, a + 1)], t - a)
    for (let j = k * 25; j < (k + 1) * 25; j++) {
      p.fromBufferAttribute(v, j).sub(point).multiplyScalar(r).add(point)
      v.setXYZ(j, p.x, p.y, p.z)
    }
  }
  path.computeVertexNormals()
  return piece(parent, path, material, 0, 0, 0)
}
function inflatable(parent: T.Group, color: number, clear = false) {
  const base = group(parent)
  const vinyl = paint(color, 0.62)
  vinyl.shininess = 81
  if (clear) {
    vinyl.transparent = true
    vinyl.opacity = 0.63
    vinyl.depthWrite = false
    vinyl.side = T.DoubleSide
  }
  piece(base, new T.TorusGeometry(0.601, 0.212, 32, 98), vinyl, 0, 0, 0.098).scale.z = 0.91
  const weld = paint(clear ? 0xf0353e : 0xff93ae, 0.38)
  piece(base, new T.TorusGeometry(0.814, 0.008, 5, 96), weld, 0, 0, 0.098)
  piece(base, new T.TorusGeometry(0.389, 0.006, 5, 96), weld, 0, 0, 0.098)
  drum(base, weld, 0, 0.602, 0.29, 0.043, 0.027)
  // A soft submerged shadow and white waterline stay attached to the moving toy.
  const shade = contact(base, 0.093, -0.072, 0.009, 1.67, 1.57, 0.31, true)
  shade.renderOrder = 1
  const foam = new T.MeshBasicMaterial({ color: 0xeaffff, transparent: true, opacity: 0.52, depthWrite: false })
  for (const a of [0.23, 2.7, 4.15]) {
    const rip = piece(base, new T.TorusGeometry(0.851, 0.008, 4, 48, 1.15), foam, 0, 0, 0.021)
    rip.rotation.z = a
  }
  return base
}
function bird(parent: T.Group) {
  const toy = inflatable(parent, 0xff4d85)
  const pink = paint(0xff5183, 0.38),
    wing = paint(0xfc3466, 0.22),
    iv = paint(0xfff0c6, 0.31),
    black = paint(0x251427, 0.14)
  sweep(
    toy,
    pink,
    [
      [0.51, -0.03, 0.11],
      [0.686, -0.064, 0.39],
      [0.69, -0.09, 0.56],
      [0.546, -0.107, 0.846],
      [0.553, -0.116, 1.025],
      [0.701, -0.124, 1.16],
      [0.85, -0.123, 1.16],
    ],
    [0.22, 0.173, 0.117, 0.109, 0.12, 0.137, 0.15],
  )
  bulge(toy, pink, [0.806, -0.126, 1.169], [0.221, 0.166, 0.194])
  sweep(
    toy,
    iv,
    [
      [0.939, -0.143, 1.166],
      [1.048, -0.148, 1.144],
      [1.12, -0.159, 1.07],
    ],
    [0.118, 0.105, 0.08],
  )
  sweep(
    toy,
    black,
    [
      [1.076, -0.155, 1.12],
      [1.134, -0.163, 1.045],
      [1.141, -0.17, 0.971],
      [1.112, -0.186, 0.913],
    ],
    [0.092, 0.083, 0.058, 0.005],
  )
  for (const s of [-1, 1]) {
    bulge(toy, iv, [0.865, -0.126 + s * 0.149, 1.204], [0.061, 0.012, 0.062])
    bulge(toy, black, [0.877, -0.126 + s * 0.162, 1.21], [0.036, 0.011, 0.037])
    bulge(toy, iv, [0.885, -0.126 + s * 0.174, 1.226], [0.011, 0.005, 0.011])
    const feather = bulge(toy, wing, [-0.165, s * 0.581, 0.28], [0.465, 0.127, 0.158])
    feather.rotation.y = 0.225
    feather.rotation.z = s * 0.15
    for (let i = 0; i < 3; i++) {
      const rib = bulge(toy, pink, [-0.39 + 0.126 * i, s * 0.681, 0.317], [0.136, 0.03, 0.031])
      rib.rotation.y = 0.67
    }
  }
  bulge(toy, pink, [-0.674, 0.016, 0.332], [0.25, 0.155, 0.126]).rotation.y = 0.72
  toy.traverse((o) => {
    o.castShadow = false
  })
  return toy
}

// CH03 pool turnaround: plain navy swim shorts, elastic waist and two loose mid-thigh legs.
function swimShorts(parent: T.Group) {
  const rail = group(parent, 0.41, cm(51), 0.001)
  const brass = metal(true),
    trim = paint(0xffeac6)
  // Mount the bar slightly open on unequal standoffs so the two leg openings
  // remain distinct when seen obliquely from the deck.
  const theta = 0.189
  const reach = cm(9.24)
  const radius = cm(0.98)
  const bar = group(rail, 0, 0, reach)
  bar.rotation.y = theta
  for (const s of [-1, 1]) {
    const end = s * cm(22.45)
    const x = end * Math.cos(theta)
    const depth = reach - end * Math.sin(theta)
    drum(rail, brass, x, 0, 0.035, 0.112, 0.066)
    drum(rail, trim, x, 0, depth / 2, 0.05, depth)
    drum(rail, brass, x, 0, depth, 0.084, 0.147)
    drum(rail, trim, x, 0, depth + 0.077, 0.044, 0.012)
  }
  drum(bar, brass, 0, 0, 0, radius, cm(47.1)).rotation.y = Math.PI / 2
  contact(rail, 0, -1.05, 0.001, cm(40), cm(33), 0.44)

  const { ctx, texture } = print(1024, 1024)
  ctx.fillStyle = '#18223b'
  ctx.fillRect(0, 0, 1024, 1024)
  const rand = randomSource(306)
  for (let i = 0; i < 45000; i++) {
    ctx.fillStyle = rand() > 0.5 ? '#cedaff10' : '#070b1936'
    ctx.fillRect(1024 * rand(), 1024 * rand(), 1.4, 2)
  }
  for (let x = 0; x < 1024; x += 6) {
    ctx.fillStyle = 'rgba(4,8,20,' + (0.1 + rand() * 0.45) + ')'
    ctx.fillRect(x, 0, 3, 112)
  }
  for (const y of [13, 43, 88, 109, 972, 987]) {
    ctx.fillStyle = '#080e20'
    ctx.fillRect(0, y, 1024, 4)
    ctx.fillStyle = '#354057'
    ctx.fillRect(0, y + 4, 1024, 2)
  }
  const navy = new T.MeshPhongMaterial({ map: texture, side: T.DoubleSide, shininess: 8, specular: 0x171e2b })
  // Lay the two halves over the bar. The fold wraps the metal, the hems open into separate legs.
  for (const side of [-1, 1]) {
    const shape = new T.PlaneGeometry(1, 1, 48, 72)
    const v = shape.attributes.position
    for (let i = 0; i < v.count; i++) {
      const u = v.getX(i) + 0.5,
        t = 0.5 - v.getY(i)
      const a = Math.PI * T.MathUtils.clamp((t - 0.075) / 0.102, 0, 1)
      const fall = Math.max(0, (t - 0.177) / 0.823)
      const middle = T.MathUtils.smoothstep(fall, 0.55, 1)
      const across = side * u
      const waves = 0.039 * Math.cos(21 * across + 0.8 * fall) + 0.019 * Math.cos(38 * across - 2 * fall)
      const r = radius + 0.007 + 0.005 * (1 + Math.cos(44 * across))
      const x = across * cm(17.8 + 3 * fall) + side * 0.102 * middle * (1 - u) + 0.052 * fall
      const y =
        r * Math.sin(a) -
        cm(36) * fall -
        Math.max(0, 0.075 - t) * cm(42) +
        middle * (0.077 * Math.sin(u * 5 + side) + 0.402 * (1 - u) ** 5 + 0.045 * side)
      const z =
        -r * Math.cos(a) +
        fall * (0.048 + waves + Math.sin(u * 3.14) * 0.105 - 0.033 * side * middle) +
        Math.sin(7 * fall + 4 * across) * 0.021 * fall
      v.setXYZ(i, x, y, z)
      shape.attributes.uv.setXY(i, (across + 1) / 2, 1 - t)
    }
    shape.computeVertexNormals()
    piece(bar, shape, navy, 0, 0, 0)
  }
  return rail
}

export function poolToys(parent: T.Group, wall: T.Group) {
  const flamingo = bird(parent)
  const ring = inflatable(parent, 0xff1535, true)
  ring.scale.setScalar(0.85)
  const trunks = swimShorts(wall)
  function update(t: number) {
    flamingo.position.set(-0.35 + 1.05 * Math.sin(0.136 * t), 5.038 + 0.117 * Math.sin(t * 0.24), -1.367)
    flamingo.rotation.z = -0.27 + 0.32 * Math.sin(0.214 * t)
    flamingo.rotation.x = 0.02 * Math.sin(t * 1.21)
    flamingo.rotation.y = 0.018 * Math.sin(t * 1.66)
    ring.position.set(3 + 0.482 * Math.sin(0.167 * t), 5.263 + 0.263 * Math.sin(0.27 * t + 0.55), -1.356)
    ring.rotation.set(0.022 * Math.sin(t), 0.017 * Math.sin(0.73 * t), t * 0.12)
  }
  update(0)
  return { trunks, flamingo, ring, update }
}
