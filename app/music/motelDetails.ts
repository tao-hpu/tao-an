import * as T from 'three'
import {
  block,
  contact,
  decal,
  drum,
  group,
  metal,
  paint,
  piece,
  randomSource,
  rim,
  cm,
  wallX,
} from './motelParts'
import { print } from './vinylPrint'

// The textile repeats freely. The shading at the skirting is a single strip.
function wallpaper() {
  const { ctx: c, texture } = print(768)
  const rnd = randomSource(419)
  c.fillStyle = '#225955'
  c.fillRect(0, 0, 768, 768)

  function palm(x: number, y: number, angle: number, shade: string) {
    c.save()
    c.translate(x, y)
    c.rotate(angle)
    c.fillStyle = shade
    for (const s of [-1, 1]) {
      for (let i = 0; i < 13; i++) {
        const t = i / 13
        const h = t * 362
        const r = 22 + 79 * Math.sin((t + 0.21) * 2.54)
        c.beginPath()
        c.moveTo(0, -h)
        c.quadraticCurveTo(s * r * 0.68, -h - 32, s * r, -h - 114 + 6 * Math.sin(i * 3))
        c.quadraticCurveTo(s * r * 0.55, -h - 59, 0, -h - 23)
        c.fill()
      }
    }
    c.strokeStyle = '#8eb38877'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(0, 64)
    c.lineTo(0, -360)
    c.stroke()
    c.restore()
  }
  // Offset the repeat and carry each frond across the tile boundary.
  for (let row = -1; row <= 2; row++)
    for (let col = -1; col <= 2; col++) {
      const x = col * 768 + (row % 2 ? 384 : 0)
      const y = row * 384 + 238
      palm(x - 43, y + 176, -0.69, '#194a49')
      palm(x + 2, y + 126, 0.49, '#356d60')
      // The same sunset and water lines as the room stationery.
      c.fillStyle = '#d4a268'
      c.beginPath()
      c.arc(x + 384, y - 101, 48, Math.PI, 2 * Math.PI)
      c.fill()
      for (let i = 0; i < 4; i++) c.fillRect(x + 322 + i * 8, y - 93 + i * 13, 124 - i * 16, 5)
    }
  for (let i = 0; i < 41000; i++) {
    c.fillStyle = rnd() > 0.5 ? '#ffedba15' : '#0d212218'
    c.fillRect(rnd() * 768, rnd() * 768, 1.5, 2.3)
  }
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.repeat.set(8, 10)
  texture.anisotropy = 4
  return new T.MeshBasicMaterial({ map: texture })
}

// The local X axis follows the wall, Y points up, and Z points into the room.
export function wallMount(parent: T.Group, side: number) {
  const wall = group(parent, side * wallX, 0, 0)
  wall.rotation.set(Math.PI / 2, (-side * Math.PI) / 2, 0)
  return wall
}

function drape(parent: T.Group, side: number) {
  // Gather the pleats towards the tie, while leaving a shaped double hem.
  const fabric = print(256, 512)
  const { ctx } = fabric
  const rnd = randomSource(43)
  ctx.fillStyle = '#ebad61'
  ctx.fillRect(0, 0, 256, 512)
  for (let x = 0; x < 256; x += 2) {
    ctx.fillStyle = 'rgba(114,60,23,' + rnd() * 0.2 + ')'
    ctx.fillRect(x, 0, 1, 512)
  }
  ctx.fillStyle = '#ffefc4'
  for (const x of [6, 11, 243, 248]) ctx.fillRect(x, 0, 1.6, 512)
  for (const y of [497, 502]) ctx.fillRect(0, y, 256, 2)
  const cloth = new T.MeshPhongMaterial({
    map: fabric.texture,
    side: T.DoubleSide,
    shininess: 5,
    specular: 0x15110a,
  })
  const shape = new T.PlaneGeometry(1, 1, 84, 52)
  const pos = shape.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5,
      v = pos.getY(i) + 0.5,
      h = v * 10
    const pull = Math.exp(-Math.pow((h - 1.22) / 0.72, 2))
    const fold = Math.sin(u * Math.PI * 10 + 0.65 * pull)
    pos.setXYZ(
      i,
      side * (5.47 - (0.945 - 0.52 * pull + 0.2 * Math.min(1, h / 4.7)) * u),
      1.556 + 0.06 * (1 - pull * 0.35) * fold + 0.06 * pull - 0.06 * Math.cos(6 * u),
      h + 0.061 + 0.019 * fold,
    )
  }
  shape.computeVertexNormals()
  piece(parent, shape, cloth, 0, 0, 0).castShadow = false
  block(parent, paint(0x1f675f), side * 5.25, 1.47, 1.27, 0.53, 0.099, 0.124, 0.039).rotation.y = side * 0.13
  drum(parent, metal(true), side * 5.19, 1.409, 1.26, 0.055, 0.033).rotation.x = Math.PI / 2
  contact(parent, side * 5, 1.55, 0.004, 0.89, 0.26, 0.37)
}

export function casement(parent: T.Group, trim: T.Material, recess: T.Material) {
  const walls = wallpaper(),
    brass = metal(true),
    wood = paint(0x88502a),
    seal = paint(0x816e53)
  const { ctx, texture } = print(16, 256)
  const fade = ctx.createLinearGradient(0, 0, 0, 256)
  fade.addColorStop(0, 'rgba(9,27,25,0)')
  fade.addColorStop(0.78, 'rgba(9,27,25,.28)')
  fade.addColorStop(1, 'rgba(9,27,25,.63)')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 16, 256)
  const width = 9.49,
    jamb = width / 2
  block(parent, trim, 0, 1.91, 0.052, width, 0.228, 0.163, 0.015)
  block(parent, seal, 0, 1.808, 0.025, width, 0.031, 0.023, 0.006)
  block(parent, recess, 0, 1.929, 0.137, width, 0.084, 0.013)
  for (const y of [1.866, 1.987]) block(parent, trim, 0, y, 0.167, width, 0.029, 0.074, 0.006)
  block(parent, seal, 0, 1.923, 0.149, width, 0.018, 0.014)
  contact(parent, 0, 1.81, 0.002, width, 0.09, 0.23)
  for (const s of [-1, 1]) {
    const side = wallMount(parent, s)
    piece(side, new T.PlaneGeometry(16, 20), walls, s * 6, 10, 0).castShadow = false
    decal(side, texture, s * 6, 0.54, 0.001, 16, 1.08)
    block(parent, wood, s * 5.446, -6, 0.119, 0.114, 15.98, 0.238, 0.012).castShadow = false
    block(parent, brass, s * 5.39, -6, 0.191, 0.02, 15.98, 0.022).castShadow = false
    block(parent, wood, s * 5.384, -6, 0.048, 0.063, 15.98, 0.09, 0.009).castShadow = false
    // Extend the window reveal past the cutaway walls at the limits of the orbit.
    const reveal = piece(parent, new T.PlaneGeometry(16, 20), walls, s * 13.5, 1.86, 10)
    reveal.rotation.x = Math.PI / 2
    reveal.castShadow = false
    block(parent, wood, s * 5.16, 1.926, 5, 0.7, 0.197, 10.04).castShadow = false
    block(parent, trim, s * (jamb + 0.072), 1.906, 5, 0.147, 0.26, 10.04, 0.014).castShadow = false
    block(parent, seal, s * (jamb - 0.007), 1.919, 5.07, 0.018, 0.057, 9.88).castShadow = false
    block(parent, trim, s * (jamb - 0.086), 1.923, 0.173, 0.175, 0.08, 0.066, 0.014)
    drape(parent, s)
  }
  for (const x of [-4.18, 3.43]) {
    block(parent, trim, x, 1.91, 5.07, 0.102, 0.14, 9.88, 0.012).castShadow = false
    block(parent, recess, x - 0.037, 1.853, 5.09, 0.018, 0.05, 9.82).castShadow = false
    block(parent, trim, x, 1.902, 0.209, 0.127, 0.17, 0.092, 0.011)
    block(parent, brass, x, 1.833, 0.429, 0.077, 0.025, 0.29, 0.012)
    for (const z of [0.322, 0.536]) drum(parent, recess, x, 1.817, z, 0.009, 0.011).rotation.x = Math.PI / 2
    block(parent, brass, x + 0.038, 1.789, 0.427, 0.041, 0.112, 0.043, 0.009)
    block(parent, brass, x + 0.106, 1.728, 0.427, 0.184, 0.038, 0.045, 0.014)
  }
}

// The chrome cradle, number card and curled cord are visible from the reverse angle.
function telephone(parent: T.Group) {
  const base = group(parent, -4.435, -0.041, 0.001)
  base.scale.setScalar(cm(20) / 1.24)
  base.rotation.z = 0.15
  const shell = paint(0xc8402a, 0.235),
    dark = paint(0x482820),
    cream = paint(0xffebc7),
    chrome = metal()
  contact(base, 0.035, -0.013, 0.002, 1.04, 1.13, 0.43)
  block(base, dark, 0, 0, 0.055, 0.89, 1.036, 0.105, 0.048)
  block(base, shell, 0, 0, 0.139, 0.96, 1.085, 0.214, 0.074)
  const face = group(base, 0, 0.005, 0.243)
  face.rotation.x = 0.16
  block(face, shell, 0, 0, 0.006, 0.918, 1.053, 0.171, 0.064)
  block(face, dark, 0, -0.078, 0.087, 0.548, 0.599, 0.016, 0.009)
  for (let i = 0; i < 12; i++)
    block(face, cream, ((i % 3) - 1) * 0.172, 0.126 - Math.floor(i / 3) * 0.137, 0.113, 0.15, 0.105, 0.058, 0.013)
  const { ctx, texture } = print(512, 680)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#352519'
  ctx.font = 'bold 59px Helvetica, sans-serif'
  for (let i = 0; i < 12; i++)
    ctx.fillText('123456789*0#'[i], 256 + ((i % 3) - 1) * 161, 87 + Math.floor(i / 3) * 133)
  ctx.fillStyle = '#ffedcc'
  ctx.fillRect(13, 566, 486, 105)
  ctx.fillStyle = '#a12a1e'
  ctx.font = 'bold 55px Helvetica, sans-serif'
  ctx.fillText('MOTEL   419', 256, 639)
  decal(face, texture, 0, -0.148, 0.145, 0.546, 0.703)
  for (const s of [-1, 1]) {
    block(face, chrome, s * 0.246, 0.343, 0.184, 0.103, 0.228, 0.198, 0.034)
    drum(face, shell, s * 0.452, 0.348, 0.203, 0.17, 0.21, 0.137)
    drum(face, dark, s * 0.452, 0.348, 0.116, 0.171, 0.017)
    block(face, shell, s * 0.45, 0.346, 0.27, 0.313, 0.323, 0.22, 0.099)
  }
  block(face, shell, 0, 0.346, 0.319, 0.926, 0.224, 0.127, 0.06)
  const points = [new T.Vector3(-0.57, 0.34, 0.52), new T.Vector3(-0.679, 0.328, 0.274)]
  for (let j = 0; j <= 192; j++) {
    const t = j / 192,
      theta = t * 28 * Math.PI
    points.push(
      new T.Vector3(
        -0.69 - 0.07 * Math.sin(t * Math.PI) + 0.047 * Math.cos(theta),
        0.205 - 0.98 * t,
        0.074 + 0.047 * Math.sin(theta),
      ),
    )
  }
  points.push(
    new T.Vector3(-0.53, -0.86, 0.04),
    new T.Vector3(-0.45, -0.81, 0.052),
    new T.Vector3(-0.406, -0.496, 0.135),
  )
  piece(base, new T.TubeGeometry(new T.CatmullRomCurve3(points), 284, 0.014, 7, false), paint(0x701c11), 0, 0, 0)
  return base
}

function birdOfParadise(parent: T.Group) {
  const pot = group(parent, 3.935, 1.218, 0)
  pot.scale.setScalar(0.76)
  contact(pot, 0.035, -0.052, 0.005, 0.82, 0.74, 0.47, true)
  const glaze = paint(0x11736b, 0.35),
    clay = paint(0xbc632d, 0.1),
    ivory = paint(0xffde9a)
  const profile = [
    [0, 0],
    [0.278, 0],
    [0.299, 0.034],
    [0.3, 0.085],
    [0.34, 0.128],
    [0.428, 0.564],
    [0.439, 0.604],
    [0.435, 0.651],
    [0.39, 0.65],
    [0.374, 0.573],
    [0.21, 0.122],
    [0, 0.122],
  ]
  piece(
    pot,
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      72,
    ).rotateX(Math.PI / 2),
    glaze,
    0,
    0,
    0,
  )
  for (let j = 0; j <= 9; j++)
    rim(pot, j === 0 || j === 9 ? clay : glaze, 0, 0, 0.15 + j * 0.045, 0.35 + j * 0.0087, 0.009)
  for (const z of [0.55, 0.577, 0.646]) rim(pot, ivory, 0, 0, z, z < 0.6 ? 0.426 : 0.42, 0.009)
  drum(pot, paint(0x3f281d), 0, 0, 0.577, 0.37, 0.021)
  const rnd = randomSource(524)
  const grain = new T.InstancedMesh(new T.DodecahedronGeometry(1), paint(0x916945), 62)
  for (let j = 0; j < 62; j++) {
    const angle = rnd() * Math.PI * 2,
      r = Math.sqrt(rnd()) * 0.348
    const m = new T.Matrix4().makeScale(0.012 + 0.022 * rnd(), 0.025, 0.018)
    m.setPosition(r * Math.cos(angle), r * Math.sin(angle), 0.592)
    grain.setMatrixAt(j, m)
  }
  pot.add(grain)
  // Broad, cupped leaves with a raised midrib, forked veins and wind splits.
  const foliage = [
    ['#386c36', '#78a745'],
    ['#12573c', '#4d8a4b'],
    ['#1b653f', '#75a943'],
  ].map(([dark, pale]) => {
    const { ctx, texture } = print(512, 1024)
    const g = ctx.createLinearGradient(0, 0, 512, 0)
    g.addColorStop(0, dark)
    g.addColorStop(0.46, pale)
    g.addColorStop(0.51, dark)
    g.addColorStop(1, pale)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 1024)
    for (const s of [-1, 1])
      for (let k = 0; k < 148; k++) {
        const y = k * 8
        ctx.beginPath()
        ctx.moveTo(256, y)
        ctx.quadraticCurveTo(256 + 124 * s, y - 37, 256 + 260 * s, y - 165)
        ctx.lineWidth = 1 + rnd() * 4
        ctx.strokeStyle = k % 3 ? '#d5d08251' : '#17281d47'
        ctx.stroke()
      }
    ctx.fillStyle = '#c4ce72'
    ctx.fillRect(252, 0, 7, 1024)
    for (let k = 0; k < 4; k++) {
      const y = 80 + 820 * rnd(),
        s = k % 2 ? 1 : -1
      ctx.save()
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.moveTo(256 + 260 * s, y)
      ctx.lineTo(256 + (35 + 120 * rnd()) * s, y + 68)
      ctx.lineTo(256 + 260 * s, y + 14)
      ctx.fill()
      ctx.restore()
    }
    return new T.MeshPhongMaterial({
      map: texture,
      alphaTest: 0.38,
      side: T.DoubleSide,
      shininess: 20,
      specular: 0x142119,
    })
  })
  const stems = paint(0x4f8639)
  for (const [i, [angle, length, height, width, bend]] of [
    [2.88, 1.19, 0.72, 0.225, 0.74],
    [4.26, 1.14, 0.9, 0.234, 0.78],
    [5.42, 1.15, 1.34, 0.238, 0.68],
    [0.37, 0.87, 1.86, 0.234, 0.62],
    [2.24, 1.02, 1.75, 0.258, 0.49],
    [3.24, 1.03, 1.99, 0.254, 0.44],
    [5.81, 0.69, 2.13, 0.22, 0.34],
    [4.72, 0.93, 1.64, 0.207, 0.57],
    [0.1, 1, 1.02, 0.184, 0.704],
  ].entries()) {
    const branch = group(pot, 0, 0, 0.581)
    branch.rotation.z = angle
    const mid = (t: number) =>
      new T.Vector3(length * (0.1 + 0.9 * t * t), 0.1 * Math.sin(t * 4), height * t + bend * Math.sin(t * Math.PI))
    const stem = new T.CatmullRomCurve3([mid(0), mid(0.13), mid(0.27), mid(0.41)])
    piece(branch, new T.TubeGeometry(stem, 12, 0.018, 6, false), stems, 0, 0, 0)
    const leaf = new T.PlaneGeometry(1, 1, 12, 36),
      pos = leaf.attributes.position
    for (let j = 0; j < pos.count; j++) {
      const u = pos.getX(j) * 2,
        t = pos.getY(j) + 0.5
      const p = mid(0.365 + t * 0.635),
        wide = width * Math.sin(Math.PI * Math.pow(t, 0.81)) ** 0.65
      const wave = Math.sin(13 * t + angle)
      const curl = ((0.05 * wave * u * u + 0.07 * u * t) * wide) / 0.23
      const roll = Math.sin(2 * angle + 0.66 * t) * 0.44
      pos.setXYZ(
        j,
        p.x + u * wide * Math.sin(roll),
        p.y + u * wide * Math.cos(roll),
        p.z + wide * (0.28 * Math.abs(u) - 0.27 * u * u) + curl,
      )
    }
    leaf.computeVertexNormals()
    piece(branch, leaf, foliage[i % 3], 0, 0, 0)
  }
  // One orange and cobalt flower extending above the fan of leaves.
  const stalk = new T.CatmullRomCurve3([
    new T.Vector3(0, 0, 0.58),
    new T.Vector3(-0.21, -0.25, 1.49),
    new T.Vector3(-0.48, -0.42, 2.17),
  ])
  piece(pot, new T.TubeGeometry(stalk, 22, 0.021, 8, false), stems, 0, 0, 0)
  const flower = group(pot, -0.48, -0.42, 2.17)
  const petals = [paint(0x233878), paint(0xff7411), paint(0xffb51b)]
  for (let k = 0; k < 7; k++) {
    const petal = piece(
      flower,
      new T.ConeGeometry(0.062, k < 2 ? 0.46 : 0.383, 10).translate(0, 0.154, 0),
      petals[k < 2 ? 0 : (k % 2) + 1],
      -0.022 * k,
      -0.01 * k,
      0.004 * k,
    )
    petal.scale.z = 0.37
    petal.rotation.order = 'ZXY'
    petal.rotation.z = k === 0 ? -1.08 : 1.13 + 0.16 * k
    petal.rotation.x = k < 2 ? 0.29 : 0.56 + 0.19 * (k - 2)
  }
}

export function deskEnds(parent: T.Group) {
  birdOfParadise(parent)
  return telephone(parent)
}

export function poolside(parent: T.Group, trim: T.Material) {
  const ceramic = print(512, 152)
  ceramic.ctx.fillStyle = '#fff0d4'
  ceramic.ctx.fillRect(0, 0, 512, 152)
  ceramic.ctx.fillStyle = '#145c65'
  ceramic.ctx.font = 'bold 80px Helvetica,sans-serif'
  ceramic.ctx.textAlign = 'center'
  ceramic.ctx.fillText('NO DIVING', 256, 105, 485)
  for (const s of [-1, 1]) {
    decal(parent, ceramic.texture, s * 2.95, 3.363, -1.181, 0.694, 0.17)
    const chair = group(parent, s * 4.27, 2.669, -1.17)
    chair.rotation.z = -s * 0.14
    const cloth = print(128, 256)
    cloth.ctx.fillStyle = '#fff5de'
    cloth.ctx.fillRect(0, 0, 128, 256)
    cloth.ctx.fillStyle = '#de3a19'
    for (let i = 0; i < 5; i++) cloth.ctx.fillRect(0, 7 + i * 51, 128, 25)
    const stripe = new T.MeshLambertMaterial({ map: cloth.texture })
    for (const y of [-0.37, 0.37]) {
      for (const x of [-0.45, 0.57]) {
        block(chair, trim, x, y, 0.059, 0.05, 0.041, 0.195, 0.015)
      }
      block(chair, trim, 0, y, 0.15, 1.55, 0.052, 0.046, 0.022)
    }
    block(chair, stripe, 0, 0, 0.167, 1.52, 0.71, 0.05, 0.021)
    const back = group(chair, 0.756 * s, 0, 0.16)
    back.rotation.y = -s * 0.829
    block(back, stripe, 0.39 * s, 0, 0, 0.8, 0.71, 0.049, 0.021)
    for (const y of [-0.37, 0.37]) block(back, trim, 0.384 * s, y, 0, 0.83, 0.051, 0.054, 0.02)
    contact(chair, 0.095, -0.041, -0.037, 2.19, 0.86, 0.23)
  }
  const tile = print(512)
  const c = tile.ctx
  c.fillStyle = '#edd1a9'
  c.fillRect(0, 0, 512, 512)
  c.fillStyle = '#a17551'
  c.fillRect(0, 0, 512, 3)
  c.fillRect(0, 0, 3, 512)
  const rnd = randomSource(449)
  for (let i = 0; i < 17000; i++) {
    c.fillStyle = rnd() > 0.5 ? '#f9eec644' : '#b0805526'
    c.fillRect(512 * rnd(), 512 * rnd(), 2.4, 1.5)
  }
  tile.texture.wrapS = tile.texture.wrapT = T.RepeatWrapping
  tile.texture.repeat.set(12, 6)
  const ground = piece(
    parent,
    new T.PlaneGeometry(18, 9),
    new T.MeshLambertMaterial({ map: tile.texture }),
    0,
    4.5,
    -1.43,
  )
  ground.castShadow = false
}
