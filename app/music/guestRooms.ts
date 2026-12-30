import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { piece } from './motelParts'
import { print } from './vinylPrint'

// The exterior has a real opening. Keep the original UVs across the stucco
// so each porch sconce still falls at the centre of its pool of light.
export function facadePanel(width: number) {
  const wall = new T.Shape()
  const half = width / 2
  wall.moveTo(-half, 0).lineTo(half, 0).lineTo(half, 2.35).lineTo(-half, 2.35).closePath()
  const cut = new T.Path()
  cut.moveTo(-.18, .62).lineTo(-.18, 1.86).lineTo(1.58, 1.86).lineTo(1.58, .62).closePath()
  wall.holes.push(cut)
  const panel = new T.ShapeGeometry(wall)
  const { position, uv } = panel.attributes
  for (let i = 0; i < uv.count; i++) uv.setXY(i, position.getX(i) / width + .5, position.getY(i) / 2.35)
  return panel.rotateX(Math.PI / 2)
}

// Bake the lamplight into the static furniture. All guest rooms together
// use one opaque draw, independent of the desk's live shadow map.
export function guestRooms(parent: T.Group, bay: number) {
  const positions: number[] = [], colors: number[] = [], indices: number[] = []
  const cube = new T.BoxGeometry(1, 1, 1)
  const planks = new T.BoxGeometry(1, 1, 1, 8, 3, 6)
  const cushion = new RoundedBoxGeometry(.52, .31, .184, 1, .084)
  const brass = new T.CylinderGeometry(1, 1, 1, 16).rotateX(Math.PI / 2)
  const shade = new T.CylinderGeometry(.143, .205, .243, 32, 1, false).rotateX(Math.PI / 2)
  const disc = new T.CircleGeometry(1, 24).rotateX(Math.PI / 2)
  const curtain = new T.PlaneGeometry(1, 1, 42, 8).rotateX(Math.PI / 2)
  const folds = curtain.attributes.position
  for (let j = 0; j < folds.count; j++) {
    const x = folds.getX(j), h = folds.getZ(j)
    const wave = Math.sin(x * 31 + h * .25)
    folds.setXYZ(j, x * (1 - h * .12), wave * .041, h + .007 * wave)
  }
  curtain.computeVertexNormals()

  const lamp = new T.Vector3(), p = new T.Vector3(), n = new T.Vector3(), c = new T.Color()
  const gold = new T.Color(0xffb969), sky = new T.Color(0xa3d9f7)
  const { ctx, texture } = print(1024, 128)
  ctx.fillStyle = '#e8b46d'
  ctx.fillRect(0, 0, 1024, 128)
  ctx.fillStyle = '#392823'
  ctx.font = 'bold 49px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  let count = 0
  function furnish(transform: T.Matrix4, mid: number, warm: boolean) {
    const number = count++
    const mx = mid + .7
    const sign = number % 4 < 2 ? -1 : 1
    const bed = .29 * sign
    lamp.set(-.62 * sign, 1.13, 1.138)
    const fill = warm ? gold : sky
    const baseLight = new T.Color(warm ? 0xc29b82 : 0x6c849e)
    const albedo = new T.Color(), indirect = new T.Color()
    function add(geo: T.BufferGeometry, rgb: number, x: number, y: number, z: number,
                 w = 1, d = 1, h = 1, emissive = false) {
      const start = positions.length / 3
      const { position, normal } = geo.attributes
      albedo.setHex(rgb)
      for (let i = 0; i < position.count; i++) {
        p.fromBufferAttribute(position, i)
        p.set(x + p.x * w, y + p.y * d, z + p.z * h)
        n.fromBufferAttribute(normal, i)
        n.set(n.x / w, n.y / d, n.z / h).normalize()
        const soft = (.69 - .18 * n.y + .24 * n.z - .12 * n.x) * (1 - .12 * p.y)
        const bounce = (warm ? 1.29 : .29) / (.88 + 2.1 * p.distanceToSquared(lamp))
        if (emissive) {
          c.copy(albedo).multiplyScalar(.94 - .13 * n.x)
        } else {
          const spill = Math.exp(-4 * (p.x - lamp.x) ** 2 - 2.2 * (p.z - 1.33) ** 2)
          const glow = warm ? spill * T.MathUtils.smoothstep(p.y, 1.5, 2.3) * .57 : 0
          c.copy(baseLight).multiplyScalar(soft).add(indirect.copy(fill).multiplyScalar(bounce + glow))
          c.multiply(albedo)
        }
        p.x += mx
        p.applyMatrix4(transform)
        positions.push(p.x, p.y, p.z)
        colors.push(c.r, c.g, c.b)
      }
      const index = geo.index
      for (let i = 0; i < (index?.count ?? position.count); i++) indices.push(start + (index ? index.getX(i) : i))
    }
    function box(color: number, x: number, y: number, z: number, w: number, d: number, h: number) {
      add(cube, color, x, y, z, w, d, h)
    }

    // Partitions, floor and a recessed window return.
    add(planks, warm ? 0xf7c185 : 0x7ea5ae, -.7, 2.51, 1.18, bay, .08, 2.38)
    box(0x633f36, -.7, 2.43, 1.04, bay, .061, .041)
    box(0x6f3e2f, -.7, 2.43, 2.09, bay, .07, .063)
    // A cabinet along the door wall is visible on the oblique approach.
    box(0x6b4130, -1.86, 2.09, .43, 1.15, .65, .83)
    box(0x966547, -1.86, 2.09, .88, 1.2, .682, .077)
    for (const z of [.25, .5, .75]) {
      box(0xab6e48, -1.86, 1.746, z, 1.043, .046, .202)
      box(0xffc27a, -1.86, 1.705, z, .147, .046, .033)
    }
    add(brass, 0x529189, -1.73, 2.18, 1.062, .112, .112, .287)
    add(brass, 0x73ad99, -1.73, 2.18, 1.25, .048, .048, .108)
    box(0x64413b, -.7, 1.25, .02, bay, 2.5, .045)
    for (const s of [-1, 1]) {
      box(0xbc967d, -.7 + s * (bay / 2 - .026), 1.24, 1.16, .052, 2.49, 2.36)
      box(0xa57c56, .895 * s, .055, 1.24, .052, .203, 1.25)
      box(0xc19978, 0, .055, 1.24 + .626 * s, 1.81, .203, .048)
      const width = s === sign ? (warm ? .325 : .539) : (warm ? .236 : .32)
      add(curtain, warm ? 0xf5bf79 : 0x809699, s * (1.082 - width / 2), .258, 1.18, width, 1, 1.68)
    }

    // Walnut headboard, turned-down linen, pillows and a woven runner.
    box(0x543934, bed, 2.032, .762, 1.41, .106, .92)
    add(planks, 0xa26045, bed, 1.969, .898, 1.285, .049, .5)
    box(0x412b27, bed, 1.26, .232, 1.22, 1.41, .398)
    add(planks, 0xfff6dc, bed, 1.24, .516, 1.321, 1.467, .213)
    box(0xfffcf0, bed, 1.243, .643, 1.333, .176, .063)
    box(warm ? 0x288a85 : 0xd4553d, bed, .829, .641, 1.339, .325, .04)
    for (const s of [-1, 1]) {
      add(cushion, 0xfffbe9, bed + s * .281, 1.673, .713)
      box(0xffc985, bed, .829 + s * .104, .665, 1.33, .018, .01)
    }
    // A little desert print and reading lamp. Its shade sits in front of
    // the headboard, leaving a visible gap behind it on the tracking shot.
    box(0x613527, bed, 2.402, 1.62, .982, .069, .59)
    box(0xffe3ba, bed, 2.36, 1.62, .925, .028, .528)
    box(warm ? 0x367e85 : 0xae685b, bed, 2.334, 1.62, .803, .028, .422)
    add(disc, 0xffb252, bed - .139 * sign, 2.315, 1.648, .124, 1, .124)
    box(0x375057, bed, 2.301, 1.482, .804, .021, .133)
    box(0x8e6244, lamp.x, lamp.y, .375, .443, .455, .583)
    box(0xba8056, lamp.x, lamp.y - .232, .553, .382, .024, .156)
    box(0xffca8d, lamp.x, lamp.y - .254, .55, .085, .028, .02)
    box(0x543c32, lamp.x, lamp.y, .694, .493, .49, .058)
    add(brass, 0xcf9446, lamp.x, lamp.y, .741, .124, .124, .041)
    add(brass, 0xd0985b, lamp.x, lamp.y, .913, .023, .023, .332)
    add(brass, 0xe5a75c, lamp.x, lamp.y, .821, .073, .073, .134)
    add(shade, warm ? 0xffe6a2 : 0xe8d3aa, lamp.x, lamp.y, lamp.z, 1, 1, 1, warm)
    add(brass, 0x9e6340, lamp.x, lamp.y, 1.02, .206, .206, .013)
    add(brass, 0x9e6340, lamp.x, lamp.y, 1.259, .144, .144, .011)

    // Door plates share one small strip of type.
    ctx.fillText(String(number + 417), number * 128 + 64, 64)
    const plaque = new T.PlaneGeometry(.249, .114).rotateX(Math.PI / 2)
    const uv = plaque.attributes.uv
    for (let j = 0; j < uv.count; j++) uv.setX(j, (number + uv.getX(j)) / 8)
    plaque.translate(mid - 1.108, -.165, 1.035).applyMatrix4(transform)
    piece(parent, plaque, plate, 0, 0, 0).castShadow = false
  }
  const plate = new T.MeshBasicMaterial({ map: texture })
  function finish() {
    const shell = new T.BufferGeometry()
    shell.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
    shell.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
    shell.setIndex(indices)
    piece(parent, shell, new T.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0).castShadow = false
  }
  return { furnish, finish }
}
