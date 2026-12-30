import * as T from 'three'
import { contact, group, piece, randomSource } from './motelParts'
import { print } from './vinylPrint'
import { facadePanel, guestRooms } from './guestRooms'

// MV01 courtyard, built in perspective behind the room's sill. The bay pitch
// is also the spacing of the amber reflections in the pool.
export const bay = 3.86
export const facadeY = 8.11
export const copingY = 6.64
const patio = -1.207

function stucco() {
  const { ctx: c, texture } = print(512, 384)
  const row = c.createLinearGradient(0, 0, 0, 384)
  for (const [offset, color] of [
    [0, '#173334'],
    [0.13, '#276362'],
    [0.65, '#48978c'],
    [0.92, '#3f827b'],
    [1, '#224b4a'],
  ] as const)
    row.addColorStop(offset, color)
  c.fillStyle = row
  c.fillRect(0, 0, 512, 384)
  const light = c.createRadialGradient(188, 106, 2, 188, 106, 87)
  light.addColorStop(0, '#ffeca8')
  light.addColorStop(0.2, '#ffb64d8b')
  light.addColorStop(1, '#ff994100')
  c.fillStyle = light
  c.fillRect(0, 0, 512, 384)
  const rnd = randomSource(417)
  for (let i = 0; i < 37000; i++) {
    c.fillStyle = rnd() < 0.5 ? '#eff6bd13' : '#0b272820'
    c.fillRect(512 * rnd(), 384 * rnd(), rnd() * 2, 1 + rnd() * 2)
  }
  return new T.MeshBasicMaterial({ map: texture })
}

function palms(root: T.Group) {
  const random = randomSource(431),
    points: number[] = [],
    colors: number[] = []
  const canopy = new T.Color()
  const trunk = new T.MeshBasicMaterial({ color: 0x343036 })
  for (const [x, y, h] of [
    [-7.8, 12.1, 4.8],
    [-4.5, 12, 5.41],
    [-3.1, 12.6, 4.6],
    [2.7, 11.94, 4.81],
    [6.4, 12, 5.55],
    [8.8, 12.32, 4.95],
  ]) {
    const tree = group(root, x, y, patio)
    const lean = random() - 0.5
    const curve = new T.QuadraticBezierCurve3(
      new T.Vector3(),
      new T.Vector3(lean * 0.2, 0, h * 0.63),
      new T.Vector3(lean, 0, h),
    )
    piece(tree, new T.TubeGeometry(curve, 14, 0.087, 7, false), trunk, 0, 0, 0).castShadow = false
    for (let i = 0; i < 22; i++) {
      const theta = i * 2.4 + random() * 0.27
      const length = 0.59 + random() * 0.98,
        rise = 1.42 - (2.26 * i) / 22
      canopy.setHex([0x122831, 0x223835, 0x192d31, 0x364235][i % 4])
      function blade(t: number, w: number) {
        points.push(
          x + lean + length * t * Math.cos(theta) - w * Math.sin(theta),
          y + length * t * Math.sin(theta) + w * Math.cos(theta),
          patio + h + rise * t - 0.86 * t * t - 0.93 * Math.abs(w),
        )
        colors.push(canopy.r, canopy.g, canopy.b)
      }
      for (let j = 0; j < 26; j++) {
        const t = j / 26
        const width = 0.195 * Math.sin(0.08 + t * 2.99) ** 0.62
        for (const side of [-1, 1]) {
          const end = t + 0.2 * (1 - t) ** 0.51 + random() * 0.042
          const w = side * width * (0.82 + 0.28 * random())
          blade(t, 0)
          blade(t + 0.042, 0)
          blade((t + end) / 2, w * 0.7)
          blade((t + end) / 2, w * 0.7)
          blade(t + 0.042, 0)
          blade(end, w)
        }
      }
    }
  }
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  mesh.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  piece(root, mesh, new T.MeshBasicMaterial({ side: T.DoubleSide, vertexColors: true }), 0, 0, 0).castShadow =
    false
}

// A continuous fan of folded terrain. The nearest spur drops into a valley
// before the sunlit ridge, so sideways motion reveals the slopes behind it.
function duskHills(root: T.Group) {
  const rnd = randomSource(175)
  const columns = 296, rows = 74
  const geo = new T.PlaneGeometry(1, 1, columns, rows)
  const p = geo.attributes.position
  const peak = (x: number) => Math.exp(-x * x)
  for (let i = 0; i < p.count; i++) {
    const a = p.getX(i) * 3.92, r = 11.8 + (p.getY(i) + .5) * 25
    const x = r * Math.sin(a), y = r * Math.cos(a)
    const u = a * 24 + Math.sin(r * .47) + .48 * Math.cos(a * 8 + r * .55)
    const crease = Math.sin(u * .97 + Math.cos(r * .31) * 1.56)
    const foothill = (3.46 + 1.07 * Math.cos(.53 * u) + .66 * Math.sin(.89 * u))
      * peak((r - 17.4 - 1.8 * Math.sin(4.18 * a)) / 3.18)
    const summit = (5.88 + 1.38 * Math.sin(.29 * u) + 1.23 * Math.sin(.51 * u + 2))
      * peak((r - 25.6 - 2.12 * Math.cos(6 * a)) / 5.43)
    const horizon = (6.54 + 1.19 * Math.cos(.62 * u) + 1.62 * Math.sin(.37 * u))
      * peak((r - 33 - Math.cos(3.2 * a)) / 3.41)
    const ledges = Math.abs(Math.sin(u * 2.14 + .73 * r + .61 * crease))
    const folds = .65 * Math.abs(crease) + .46 * ledges + .12 * Math.cos(4.2 * u - r) + rnd() * .099
    p.setXYZ(i, x, y, -1.87 + foothill + summit + horizon + folds)
  }
  geo.computeVertexNormals()
  const normals = geo.attributes.normal
  const colors: number[] = []
  const sun = new T.Vector3(-.95, -.16, .28).normalize()
  const rock = new T.Color(0x453952), light = new T.Color(0xcb7464), haze = new T.Color(0xf1a492)
  const color = new T.Color(), normal = new T.Vector3()
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getY(i))
    const slope = normal.fromBufferAttribute(normals, i).dot(sun)
    const glow = T.MathUtils.smoothstep(slope, .21, .93) * T.MathUtils.smoothstep(p.getZ(i), 0, 5.5)
    const mist = T.MathUtils.smoothstep(r, 16, 37)
    // Secondary slopes face the valley. Keep a band of cool reflected
    // light under the rim even on the west-facing slopes at sunset.
    const ridge = .5 + .5 * Math.cos(1.44 * p.getX(i) + .91 * p.getY(i) + 1.13 * p.getZ(i))
    const height = T.MathUtils.smoothstep(p.getZ(i), .8, 6.7)
    const albedo = (.31 + .69 * height) * (.62 + .27 * normal.z + .11 * ridge)
    color.copy(rock).lerp(light, .77 * glow * albedo).lerp(haze, .014 + .31 * mist)
    colors.push(color.r, color.g, color.b)
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  piece(root, geo, new T.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0).castShadow = false
}

function concrete(floor: boolean, lit = false) {
  const { ctx: c, texture } = print(512, 256)
  const grad = c.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, floor ? '#372f32' : '#5e5b64')
  grad.addColorStop(0.28, floor ? '#6b5344' : '#77737a')
  grad.addColorStop(0.84, floor ? '#9a7d6b' : '#8c8988')
  grad.addColorStop(1, floor ? '#b69f88' : '#898686')
  c.fillStyle = grad
  c.fillRect(0, 0, 512, 256)
  if (floor) {
    const glow = c.createRadialGradient(320, 0, 10, 320, 0, 234)
    glow.addColorStop(0, lit ? '#ffa34598' : '#16222633')
    glow.addColorStop(1, '#be864500')
    c.fillStyle = glow
    c.fillRect(0, 0, 512, 256)
  } else {
    for (let x = 0; x < 512; x += 32) {
      c.fillStyle = '#4f45474a'
      c.fillRect(x, 0, 2, 256)
      c.fillStyle = '#f3dbbc44'
      c.fillRect(x + 2, 0, 1, 256)
    }
  }
  const rnd = randomSource(419)
  for (let i = 0; i < 16000; i++) {
    c.fillStyle = rnd() > 0.5 ? '#ead4a41a' : '#3524221c'
    c.fillRect(512 * rnd(), 256 * rnd(), 1.6, 1.3)
  }
  return new T.MeshBasicMaterial({ map: texture })
}

// A single footprint and UV space keep both inside corners continuous.
// The three runs of fascia butt against one another below this surface.
function courtyardRoof(root: T.Group) {
  const half = 2 * bay, overhang = .06, depth = 3.166, inset = .814
  const inner = half - inset, outer = half + depth
  const front = facadeY - half - overhang, far = facadeY + depth
  const tip = half + overhang
  const footprint = new T.Shape()
  footprint.moveTo(-outer, front)
    .lineTo(-inner, front).lineTo(-inner, facadeY - inset)
    .lineTo(inner, facadeY - inset).lineTo(inner, front)
    .lineTo(outer, front).lineTo(outer, facadeY + overhang)
    .lineTo(tip, facadeY + overhang).lineTo(tip, far)
    .lineTo(-tip, far).lineTo(-tip, facadeY + overhang)
    .lineTo(-outer, facadeY + overhang).closePath()

  const slab = new T.ExtrudeGeometry(footprint, { depth: .136, bevelEnabled: false })
  const { position, uv } = slab.attributes
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) + outer) / (outer * 2), (position.getY(i) - front) / (far - front))
  }
  piece(root, slab, concrete(false), 0, 0, patio + 2.33).castShadow = false
}

export function courtyard(parent: T.Group) {
  const root = group(parent)
  const rooms = guestRooms(root, bay)
  const panels: T.Matrix4[] = []
  const sky = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    vertexShader: `varying float altitude;
    void main(){
      altitude=position.z/45.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `varying float altitude;
    void main(){
      vec3 color=mix(vec3(1.,.484,.295),vec3(.161,.262,.425),smoothstep(.013,.383,altitude));
      gl_FragColor=vec4(mix(color,vec3(.021,.058,.165),smoothstep(.276,.73,altitude)),1.);
      #include <colorspace_fragment>
    }`,
  })
  const dome = piece(root, new T.SphereGeometry(45, 36, 20), sky, 0, 0, 0)
  dome.castShadow = false
  dome.renderOrder = -1
  duskHills(root)
  palms(root)
  courtyardRoof(root)
  // Batch trim, reveals, doors, fixtures and seating by finish, across all three wings.
  const groups = new Map<T.Material, T.Matrix4[]>()
  const matte = (color: number) => new T.MeshLambertMaterial({ color })
  const trim = matte(0xfce7c4),
    frame = matte(0x657373)
  const shade = matte(0x203136),
    door = matte(0x254249),
    chrome = matte(0xd7c8ab)
  const lamp = new T.MeshBasicMaterial({ color: 0xffeca6 })
  const pane = new T.MeshBasicMaterial({ color: 0xa6ddf4, transparent: true, opacity: .066, depthWrite: false })
  const path = concrete(true),
    warmPath = concrete(true, true),
    line = matte(0x736052),
    soil = matte(0x43352f)
  const box = new T.BoxGeometry(1, 1, 1)
  function wing(x: number, y: number, angle: number, count: number) {
    const transform = new T.Matrix4().makeRotationZ(angle).setPosition(x, y, patio)
    function part(mat: T.Material, x: number, y: number, z: number, w: number, d: number, h: number) {
      let batch = groups.get(mat)
      if (!batch) {
        batch = []
        groups.set(mat, batch)
      }
      batch.push(new T.Matrix4().makeScale(w, d, h).setPosition(x, y, z).premultiply(transform))
    }
    const w = count * bay
    function fascia(material: T.Material, offset: number, z: number, width: number, height: number) {
      const stop = offset + width / 2
      // The back trim includes both corner caps. End each wing at its face.
      const span = angle === 0 ? w - 2 * (offset - width / 2) : w - stop
      part(material, -Math.sign(angle) * stop / 2, -offset, z, span, width, height)
    }
    fascia(trim, .806, 2.418, .086, .197)
    fascia(frame, .853, 2.49, .026, .022)
    fascia(shade, .687, 2.298, .049, .057)
    part(frame, 0, 3.122, 2.49, w, 0.075, 0.107)
    // The back walk owns both corners. Stop the side slabs at its edge so
    // two coplanar concrete finishes never compete underneath a doormat.
    const walk = 1.356
    const plinth = 0.266
    const direction = Math.sign(angle)
    const inset = Math.abs(direction) * plinth
    part(line, (-direction * inset) / 2, -plinth / 2, 0.003, w - inset, plinth, 0.004)
    for (let i = 0; i < count; i++) {
      const mid = (i - (count - 1) / 2) * bay
      const dx = mid - 1.108,
        wx = mid + 0.7
      const corner = (direction > 0 && i === count - 1) || (direction < 0 && i === 0)
      const cut = corner ? walk : 0
      part(i % 2 === 0 ? warmPath : path, mid - (direction * cut) / 2, -walk / 2, -0.025, bay - cut, walk, 0.057)
      if (i % 3 === 1) {
        part(frame, mid + 0.57, 1.05, 2.584, 0.76, 0.52, 0.232)
        part(chrome, mid + 0.57, 1.05, 2.716, 0.789, 0.574, 0.047)
        for (let j = 0; j < 4; j++) part(shade, mid + 0.57, 0.775, 2.5 + j * 0.045, 0.662, 0.044, 0.021)
      }
      panels.push(new T.Matrix4().makeTranslation(mid, -.015, 0).premultiply(transform))
      rooms.furnish(transform, mid, i % 2 === 0)
      part(trim, dx, -.052, .999, .933, .103, 2.006)
      part(shade, dx, -.11, .973, .844, .028, 1.946)
      part(door, dx, -.127, .944, .798, .022, 1.88)
      for (const s of [-1, 1]) {
        for (const z of [.491, 1.465]) {
          part(shade, dx + s * .174, -.145, z, .31, .016, .637)
          part(door, dx + s * .174, -.152, z, .274, .018, .596)
        }
      }
      part(chrome, dx + .292, -.159, .87, .064, .044, .182)
      part(chrome, dx + .292, -.209, .903, .045, .065, .046)
      part(chrome, dx + .235, -.244, .903, .17, .032, .036)
      part(soil, dx, -.379, .017, .874, .466, .022)
      part(line, dx, -.379, .03, .786, .385, .008)
      for (let j = 0; j < 8; j++) part(soil, dx, -.529 + .043 * j, .035, .741, .012, .005)
      part(frame, mid - 0.496, -0.075, 1.71, 0.184, 0.146, 0.26)
      part(lamp, mid - 0.496, -0.141, 1.706, 0.147, 0.088, 0.178)
      for (const s of [-1, 1]) {
        part(frame, mid - .496, -.152, 1.706 + s * .105, .195, .136, .041)
        part(frame, mid - .496 + s * .076, -.18, 1.706, .017, .038, .185)
      }
      // Sliding windows, recessed reveals, sills and a louvered A/C under each window.
      for (const k of [-1, 1]) {
        part(trim, wx + k * 0.893, -0.103, 1.24, 0.064, 0.104, 1.317)
        part(trim, wx, -0.105, 1.24 + k * 0.634, 1.83, 0.118, 0.065)
      }
      part(pane, wx, -.035, 1.24, 1.742, .009, 1.214)
      part(chrome, wx, -0.112, 1.24, 0.04, 0.084, 1.232)
      part(trim, wx, -0.114, 0.59, 1.915, 0.19, 0.059)
      part(frame, wx, -0.052, 0.29, 0.919, 0.12, 0.286)
      for (let j = 0; j < 6; j++) part(chrome, wx, -0.122, 0.18 + j * 0.045, 0.884, 0.027, 0.014)
      if (i + 1 < count) part(line, mid + bay / 2, -walk / 2, 0.005, 0.022, walk, 0.011)
      if (i % 2 === 1) {
        const post = mid + bay / 2 - 0.035
        part(trim, post, -0.673, 1.15, 0.073, 0.082, 2.3)
        part(chrome, post, -0.673, 0.07, 0.108, 0.102, 0.14)
      }
      if (i % 3 === 1) {
        const seat = mid - 0.237
        const anchor = group(root, x, y, patio)
        anchor.rotation.z = angle
        contact(anchor, seat + .027, -.5, .007, .585, .498, .45)
        part(trim, seat, -0.524, 0.386, 0.475, 0.426, 0.052)
        for (const k of [-1, 1]) {
          part(trim, seat + k * 0.208, -0.68, 0.203, 0.031, 0.029, 0.4)
          part(trim, seat + k * 0.208, -0.34, 0.372, 0.031, 0.033, 0.744)
          part(trim, seat + k * 0.208, -0.505, 0.571, 0.035, 0.384, 0.036)
          part(trim, seat + k * 0.208, -0.675, 0.472, 0.026, 0.027, 0.187)
        }
        for (let j = 0; j < 4; j++) part(trim, seat, -0.34, 0.49 + 0.084 * j, 0.454, 0.042, 0.069)
      }
    }
  }
  wing(0, facadeY, 0, 4)
  for (const side of [-1, 1]) wing(side * bay * 2, facadeY - bay, (-side * Math.PI) / 2, 2)
  const fronts = new T.InstancedMesh(facadePanel(bay), stucco(), panels.length)
  panels.forEach((m, i) => fronts.setMatrixAt(i, m))
  root.add(fronts)
  rooms.finish()
  for (const [material, matrices] of groups) {
    const batch = new T.InstancedMesh(box, material, matrices.length)
    matrices.forEach((m, i) => batch.setMatrixAt(i, m))
    root.add(batch)
  }
}
