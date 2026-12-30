import * as T from 'three'
import { cm, contact, drum, group, metal, paint, piece, randomSource } from './motelParts'
import { print } from './vinylPrint'

// The front of the crown faces along the wall towards the listener.
export function cowboyHat(wall: T.Group) {
  const hook = group(wall, 0.785, cm(70.4), 0.002)
  const brass = metal(true)
  drum(hook, brass, 0, 0.38, 0.032, 0.097, 0.063)
  drum(hook, brass, 0, 0.38, 0.306, 0.038, 0.56)
  drum(hook, brass, 0, 0.38, 0.587, 0.095, 0.069)
  contact(hook, 0, -0.095, 0.003, cm(35), cm(37), 0.49, true)
  const hat = group(hook, 0, 0, 0.526)
  hat.rotation.set(-0.256, -0.164, 1.81)
  const { ctx, texture } = print(1536, 384)
  ctx.fillStyle = '#bd1d17'
  ctx.fillRect(0, 0, 1536, 384)
  const rand = randomSource(606)
  for (let i = 0; i < 24500; i++) {
    ctx.fillStyle = rand() > 0.5 ? '#44010021' : '#ffd6b921'
    ctx.fillRect(rand() * 1536, rand() * 384, 2, 2)
  }
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff6de'
  ctx.font = 'bold 58px Georgia, serif'
  ctx.fillText('OFF THE', 768, 206, 253)
  ctx.fillText('RECORD', 768, 262, 248)
  ctx.font = 'bold 32px Arial, sans-serif'
  ctx.fillText('TAO HAI', 768, 304)
  const crown = new T.MeshLambertMaterial({ map: texture, side: T.DoubleSide })
  const felt = paint(0xc81d18, 0.016)
  felt.side = T.DoubleSide
  const cord = paint(0x891312, 0.019)
  // Curled sides, a low front lip and a centre crease in the pinched felt.
  function brim(a: number, t: number) {
    const side = Math.sin(a)
    return new T.Vector3(
      cm((8 + 9 * t) * side),
      -cm((10 + 9.5 * t) * Math.cos(a)),
      cm(t * t * (5.4 * side ** 4 - 0.82 * Math.cos(a))),
    )
  }
  function profile(a: number, t: number) {
    const r = 1 - 0.17 * t - 0.83 * Math.pow(t, 9)
    const x = Math.sin(a),
      y = -Math.cos(a)
    const pinch = Math.exp(-((Math.abs(x) - 0.69) ** 2 / 0.058 + (y + 0.715) ** 2 / 0.14 + (t - 0.63) ** 2 / 0.04))
    const dent = Math.exp(-((r * x) ** 2) / 0.04)
    return new T.Vector3(
      cm(x * (8.52 * r - 1.08 * pinch)),
      cm(y * (10.53 * r - 1.16 * pinch)),
      cm(13 * (1 - (1 - t) ** 2.1) - 2.86 * t ** 3 * dent),
    )
  }
  function surface(material: T.Material, point: typeof brim, steps: number) {
    const geo = new T.PlaneGeometry(1, 1, 88, steps)
    const { uv, position } = geo.attributes
    for (let i = 0; i < position.count; i++) {
      const p = point(Math.PI * (2 * uv.getX(i) - 1), uv.getY(i))
      position.setXYZ(i, p.x, p.y, p.z)
    }
    geo.computeVertexNormals()
    piece(hat, geo, material, 0, 0, 0)
  }
  surface(felt, brim, 10)
  surface(crown, profile, 32)
  function piping(path: (a: number) => T.Vector3, radius: number, mat: T.Material) {
    const points = Array.from({ length: 72 }, (_, i) => path((i * Math.PI) / 36))
    piece(hat, new T.TubeGeometry(new T.CatmullRomCurve3(points, true), 88, cm(radius), 6, true), mat, 0, 0, 0)
  }
  piping((a) => brim(a, 1), 0.25, felt)
  for (const t of [0.036, 0.056]) piping((a) => profile(a, t), 0.29, cord)
  return hook
}
