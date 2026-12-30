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

// Loft the two profiles of the inflatable from its collar to the tip of
// the bill. Each section gives the outer XZ, inner XZ, centre Y and half width.
function flamingoNeck(toy: T.Group, pink: T.Color, ivory: T.Color, black: T.Color) {
  const sections = [
    [.343, .251, .705, .034, -.032, .211],
    [.506, .455, .862, .312, -.062, .174],
    [.558, .552, .814, .599, -.083, .123],
    [.509, .681, .722, .727, -.096, .113],
    [.433, .852, .656, .894, -.107, .111],
    [.436, 1.064, .661, .995, -.116, .116],
    [.557, 1.243, .698, 1.001, -.122, .137],
    [.695, 1.337, .742, .982, -.125, .155],
    [.806, 1.363, .806, .975, -.126, .166],
    [.887, 1.349, .887, .989, -.126, .155],
    [.961, 1.301, .961, 1.035, -.132, .116],
    [1.002, 1.261, .989, 1.053, -.139, .106],
    [1.113, 1.222, 1.044, 1.032, -.149, .096],
    [1.201, 1.132, 1.077, 1.003, -.158, .087],
    [1.218, 1.009, 1.098, .965, -.168, .061],
    [1.179, .929, 1.097, .927, -.174, .036],
    [1.107, .903, 1.106, .904, -.176, .001],
  ]
  const curve = (lower: boolean) => new T.CatmullRomCurve3(
    sections.map(([x, z, u, v, y, r]) => lower ? new T.Vector3(u, v, r) : new T.Vector3(x, z, y)),
    false, 'catmullrom', .43,
  )
  const back = curve(false), chest = curve(true)
  const positions: number[] = [], tint: number[] = [], indices: number[] = []
  const count = 40, steps = (sections.length - 1) * 6
  for (let i = 0; i <= steps; i++) {
    const a = back.getPoint(i / steps), b = chest.getPoint(i / steps)
    const color = pink.clone().lerp(ivory, T.MathUtils.smoothstep(i, 61, 62))
      .lerp(black, T.MathUtils.smoothstep(i, 75, 76))
    for (let j = 0; j < count; j++) {
      const phi = j / count * tau
      const u = .5 + .5 * Math.cos(phi)
      positions.push(T.MathUtils.lerp(b.x, a.x, u), a.z + b.z * Math.sin(phi), T.MathUtils.lerp(b.y, a.y, u))
      tint.push(color.r, color.g, color.b)
      if (i === steps) continue
      const left = i * count + j, right = i * count + (j + 1) % count
      indices.push(left, left + count, right, right, left + count, right + count)
    }
  }
  const skin = new T.BufferGeometry()
  skin.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  skin.setAttribute('color', new T.Float32BufferAttribute(tint, 3))
  skin.setIndex(indices)
  skin.computeVertexNormals()
  const vinyl = paint(0xffffff, .115)
  vinyl.vertexColors = true
  vinyl.shininess = 32
  piece(toy, skin, vinyl, 0, 0, 0)
}

function inflatable(parent: T.Group, color: number, clear = false) {
  const base = group(parent)
  const vinyl = paint(color, clear ? .25 : .125)
  vinyl.shininess = 32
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
  const valve = group(base, -.423, -.422, .29)
  drum(valve, weld, 0, 0, 0, .043, .017)
  drum(valve, vinyl, 0, 0, .013, .028, .021)
  drum(valve, weld, 0, 0, .026, .02, .011)
  return base
}
function bird(parent: T.Group) {
  const toy = inflatable(parent, 0xff4d85)
  const pink = paint(0xff5882, .13),
    wing = paint(0xf83f6b, .105),
    iv = paint(0xfff1d6, .07),
    black = paint(0x251427, .08)
  pink.shininess = wing.shininess = 30
  flamingoNeck(toy, pink.color, iv.color, black.color)
  const copper = paint(0xa34423, .075), blush = paint(0xff8090, .095)
  const glint = new T.MeshBasicMaterial({ color: 0xfffcec })
  for (const s of [-1, 1]) {
    // Tangent frame on the ellipsoid, with a shallow printed eye and catchlight.
    const eye = group(toy, .862, -.126 + s * .157, 1.216)
    eye.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), new T.Vector3(.2, s, .22).normalize())
    bulge(eye, iv, [0, 0, 0], [.059, .059, .012])
    bulge(eye, copper, [.006, 0, .009], [.043, .043, .009])
    bulge(eye, black, [.008, 0, .015], [.035, .035, .008])
    bulge(eye, glint, [-.005, -s * .014, .022], [.009, .009, .003])
    bulge(eye, glint, [.022, s * .009, .022], [.004, .004, .002])
    bulge(toy, copper, [1.048, -.145 + s * .098, 1.155], [.014, .004, .006]).rotation.y = .42
    const fin = group(toy, -.144, s * .565, .286)
    fin.rotation.set(0, .18, s * .13)
    bulge(fin, wing, [0, 0, 0], [.457, .137, .157])
    for (let i = 0; i < 4; i++) {
      const x = -.234 + i * .119
      const y = .137 * Math.sqrt(1 - (x / .457) ** 2)
      const rib = bulge(fin, i === 3 ? blush : pink, [x, s * (y - .009), .027], [.109 - i * .009, .022, .038])
      rib.rotation.y = .66
      rib.rotation.z = -s * x * .72
    }
  }
  for (const s of [-1, 0, 1]) {
    const tail = bulge(toy, s ? wing : pink, [-.669, .103 * s, s ? .31 : .37], [.236, .082, .102])
    tail.rotation.set(0, s ? .49 : .82, -.29 * s)
  }
  toy.traverse((o) => {
    o.castShadow = false
  })
  return toy
}

// CH03 pool turnaround: plain navy swim shorts, elastic waist and two loose mid-thigh legs.
function swimShorts(parent: T.Group) {
  // Offset along the wall to clear the window-side leaf tips at full swing.
  const rail = group(parent, .91, cm(51), .001)
  const brass = metal(true),
    trim = paint(0xffeac6)
  // Mount the bar slightly open on unequal standoffs so the two leg openings
  // remain distinct when seen obliquely from the deck.
  const theta = 0.189
  const reach = cm(8.8)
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
  const legs: T.Mesh[] = []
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
    // The fabric on and behind the rail stays pinned. Both panels share
    // the same displacement at the seam until the leg openings divide.
    const blown = v.clone()
    for (let i = 0; i < v.count; i++) {
      const across = 2 * shape.attributes.uv.getX(i) - 1
      const free = T.MathUtils.smoothstep(1 - shape.attributes.uv.getY(i), .18, 1)
      const ripple = Math.sin(5 * across + 2 * free)
      blown.setXYZ(i, v.getX(i) + .059 * free, v.getY(i) + .021 * free * ripple,
        v.getZ(i) + free * (.105 + .043 * ripple))
    }
    shape.morphAttributes.position = [blown]
    legs.push(piece(bar, shape, navy, 0, 0, 0))
  }
  return { rail, sway(wind: number) {
    for (const leg of legs) leg.morphTargetInfluences![0] = wind
  } }
}

export function poolToys(parent: T.Group, wall: T.Group) {
  const flamingo = bird(parent)
  const ring = inflatable(parent, 0xff1535, true)
  ring.scale.setScalar(0.85)
  const trunks = swimShorts(wall)
  function update(t: number, wind = 0) {
    trunks.sway(wind)
    flamingo.position.set(-0.35 + 1.05 * Math.sin(0.136 * t), 5.038 + 0.117 * Math.sin(t * 0.24), -1.367)
    flamingo.rotation.z = -0.27 + 0.32 * Math.sin(0.214 * t)
    flamingo.rotation.x = 0.02 * Math.sin(t * 1.21)
    flamingo.rotation.y = 0.018 * Math.sin(t * 1.66)
    ring.position.set(3 + 0.482 * Math.sin(0.167 * t), 5.263 + 0.263 * Math.sin(0.27 * t + 0.55), -1.356)
    ring.rotation.set(0.022 * Math.sin(t), 0.017 * Math.sin(0.73 * t), t * 0.12)
  }
  update(0)
  return { trunks: trunks.rail, flamingo, ring, update }
}
