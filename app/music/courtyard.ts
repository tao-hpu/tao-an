import * as T from 'three'
import { group, piece, randomSource } from './motelParts'
import { print } from './vinylPrint'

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

function windowGlass(lit: boolean) {
  const { ctx: c, texture } = print(512, 384)
  const room = c.createLinearGradient(0, 0, 0, 384)
  room.addColorStop(0, lit ? '#ffaf56' : '#29454b')
  room.addColorStop(0.29, lit ? '#ffdf84' : '#758782')
  room.addColorStop(1, lit ? '#e07839' : '#2b4146')
  c.fillStyle = room
  c.fillRect(0, 0, 512, 384)
  if (lit) {
    c.fillStyle = '#91532e'
    c.fillRect(0, 287, 330, 97)
    c.fillStyle = '#fff7bc'
    c.beginPath()
    c.ellipse(114, 62, 43, 14, 0, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#b47443'
    c.fillRect(45, 210, 104, 65)
    c.fillStyle = '#834525'
    c.fillRect(53, 218, 88, 49)
  }
  for (let x = lit ? 222 : 67; x < 512; x++) {
    const k = 0.22 + 0.21 * Math.cos(0.14 * x + Math.sin(0.1 * x))
    c.fillStyle = 'rgba(24,18,24,' + k + ')'
    c.fillRect(x, 0, 1, 384)
  }
  const gloss = c.createLinearGradient(0, 20, 430, 384)
  gloss.addColorStop(0, '#ffeab922')
  gloss.addColorStop(0.54, '#fff3b802')
  gloss.addColorStop(1, '#25364b77')
  c.fillStyle = gloss
  c.fillRect(0, 0, 512, 384)
  return new T.MeshBasicMaterial({ map: texture })
}

// Fronds share one mesh. Each split leaf bends over its own midrib.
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

// Distant ridges behind the palms. Keep the view through the breezeway independent of the room camera.
function duskHills(root: T.Group) {
  const rnd = randomSource(175)
  for (let i = 0; i < 3; i++) {
    const points: number[] = []
    for (let j = 0; j <= 240; j++) {
      const x = (j - 120) * 0.43
      const h =
        1.4 - i * 0.63 + 0.38 * Math.sin(x * 0.39 + i * 3) + 0.29 * Math.cos(x * 0.83 + 2 * i) + 0.15 * rnd()
      points.push(x, 29 - i * 4, h, x, 29 - i * 4, -10)
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    const indices: number[] = []
    for (let j = 0; j < 480; j += 2) indices.push(j, j + 1, j + 2, j + 2, j + 1, j + 3)
    geo.setIndex(indices)
    piece(
      root,
      geo,
      new T.MeshBasicMaterial({ color: [0x997a7c, 0x66596b, 0x46394a][i], side: T.DoubleSide }),
      0,
      0,
      0,
    ).castShadow = false
  }
}

function concrete(floor: boolean, lit = false) {
  const { ctx: c, texture } = print(512, 256)
  const grad = c.createLinearGradient(0, 0, 0, 256)
  grad.addColorStop(0, floor ? '#372f32' : '#5e5b64')
  grad.addColorStop(0.28, floor ? '#6b5344' : '#77737a')
  grad.addColorStop(0.84, floor ? '#9a7d6b' : '#8c8988')
  grad.addColorStop(1, floor ? '#b69f88' : '#545258')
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

function doors() {
  const { ctx: c, texture } = print(128, 256)
  const g = c.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, '#111d22')
  g.addColorStop(1, '#25393b')
  c.fillStyle = g
  c.fillRect(0, 0, 128, 256)
  for (const x of [13, 67])
    for (const y of [14, 145]) {
      c.strokeStyle = '#324248'
      c.lineWidth = 3
      c.strokeRect(x, y, 44, 91)
      c.strokeStyle = '#122329'
      c.strokeRect(x + 1, y + 2, 43, 90)
    }
  c.fillStyle = '#b19964'
  c.fillRect(59, 113, 9, 7)
  return new T.MeshBasicMaterial({ map: texture })
}

export function courtyard(parent: T.Group) {
  const root = group(parent)
  const plaster = stucco(),
    bright = windowGlass(true),
    dusk = windowGlass(false)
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
  // Batch trim, reveals, doors, fixtures and seating by finish, across all three wings.
  const groups = new Map<T.Material, T.Matrix4[]>()
  const matte = (color: number) => new T.MeshLambertMaterial({ color })
  const paint = matte(0x377f7c),
    trim = matte(0xfce7c4),
    roof = concrete(false),
    frame = matte(0x657373)
  const shade = matte(0x203136),
    door = doors(),
    chrome = matte(0xd7c8ab)
  const lamp = new T.MeshBasicMaterial({ color: 0xffeca6 })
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
    part(paint, 0, 1.49, 1.13, w, 2.97, 2.49)
    part(roof, 0, 1.176, 2.398 + Math.abs(angle) * 0.003, w + 0.12, 3.98, 0.136)
    const end = -Math.sign(angle) * 0.43
    const soffit = angle === 0 ? w - 1.6 : w - 0.858
    part(trim, end, -0.806, 2.418, soffit, 0.086, 0.197)
    part(frame, end, -0.853, 2.49, soffit, 0.026, 0.022)
    part(shade, end, -0.687, 2.298, soffit, 0.049, 0.057)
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
      // BoxGeometry maps the -Y face across X and Z.
      part(plaster, mid, -0.006, 1.175, bay, 0.018, 2.35)
      part(trim, dx, -0.052, 0.999, 0.933, 0.103, 2.006)
      part(shade, dx, -0.11, 0.973, 0.844, 0.028, 1.946)
      part(door, dx, -0.127, 0.944, 0.798, 0.022, 1.88)
      part(chrome, dx + 0.292, -0.154, 0.87, 0.04, 0.055, 0.182)
      part(chrome, dx + 0.293, -0.191, 0.903, 0.083, 0.068, 0.068)
      part(soil, dx, -0.379, 0.015, 0.874, 0.466, 0.021)
      part(frame, mid - 0.496, -0.075, 1.71, 0.184, 0.146, 0.26)
      part(lamp, mid - 0.496, -0.141, 1.706, 0.147, 0.088, 0.178)
      part(frame, mid - 0.496, -0.152, 1.823, 0.195, 0.136, 0.062)
      // Sliding windows, recessed reveals, sills and a louvered A/C under each window.
      part(shade, wx, -0.04, 1.24, 1.85, 0.067, 1.31)
      part(i % 2 === 0 ? bright : dusk, wx, -0.078, 1.24, 1.73, 0.04, 1.199)
      for (const k of [-1, 1]) {
        part(trim, wx + k * 0.893, -0.103, 1.24, 0.064, 0.104, 1.317)
        part(trim, wx, -0.105, 1.24 + k * 0.634, 1.83, 0.118, 0.065)
      }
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
  for (const [material, matrices] of groups) {
    const batch = new T.InstancedMesh(box, material, matrices.length)
    matrices.forEach((m, i) => batch.setMatrixAt(i, m))
    root.add(batch)
  }
}
