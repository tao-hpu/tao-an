import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { print } from './vinylPrint'

// In the room the 12-inch LP spans 1.92 units, including the rounded edge.
export const cm = (length: number) => (length * 1.92) / 30.48
export const wallX = 5.5

export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const object = new T.Group()
  parent.add(object)
  object.position.set(x, y, z)
  return object
}

export function paint(color: number, gloss = 0.1) {
  return new T.MeshPhongMaterial({ color, specular: new T.Color().setScalar(gloss), shininess: 48 })
}

export function piece<G extends T.BufferGeometry, M extends T.Material>(
  parent: T.Object3D,
  geometry: G,
  material: M,
  x: number,
  y: number,
  z: number,
) {
  const object = new T.Mesh(geometry, material)
  object.position.set(x, y, z)
  object.castShadow = !material.transparent
  object.receiveShadow = true
  parent.add(object)
  return object
}

export function block(
  parent: T.Object3D,
  material: T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  bevel = 0,
) {
  return piece(
    parent,
    bevel ? new RoundedBoxGeometry(w, h, d, 3, bevel) : new T.BoxGeometry(w, h, d),
    material,
    x,
    y,
    z,
  )
}

export function drum(
  parent: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  depth: number,
  top = r,
) {
  const shape = new T.CylinderGeometry(top, r, depth, r > 0.5 ? 160 : 48).rotateX(Math.PI / 2)
  return piece(parent, shape, mat, x, y, z)
}

export function rim(
  parent: T.Object3D,
  mat: T.Material,
  x: number,
  y: number,
  z: number,
  r: number,
  thickness: number,
) {
  return piece(parent, new T.TorusGeometry(r, thickness, 10, r > 0.5 ? 168 : 64), mat, x, y, z)
}

export function decal(parent: T.Object3D, map: T.Texture, x: number, y: number, z: number, w: number, h: number) {
  const mat = new T.MeshLambertMaterial({ map, transparent: true, depthWrite: false })
  return piece(parent, new T.PlaneGeometry(w, h), mat, x, y, z)
}

// A curved strip of light, dark window frame and warm floor reflected in polished metal.
export function metal(brass = false) {
  const { texture, ctx } = print(384)
  const reflection = ctx.createLinearGradient(50, 0, 242, 380)
  const values = [
    '#171b22',
    '#a2b0b3',
    '#fbffff',
    '#858885',
    '#393633',
    '#191917',
    '#fbfbef',
    '#fffbf0',
    '#77746a',
    '#36322d',
    '#a99b87',
    '#fff9ed',
    '#63615c',
    '#312f2c',
  ]
  const stops = [0, 0.1, 0.25, 0.28, 0.34, 0.39, 0.41, 0.45, 0.51, 0.55, 0.57, 0.66, 0.79, 1]
  values.forEach((color, i) => reflection.addColorStop(stops[i], color))
  ctx.fillStyle = reflection
  ctx.fillRect(0, 0, 384, 384)
  ctx.fillStyle = '#ffffff88'
  ctx.fillRect(84, 0, 14, 384)
  ctx.fillRect(101, 0, 4, 384)
  return new T.MeshMatcapMaterial({ matcap: texture, color: brass ? 0xffc258 : 0xffffff })
}

// A soft contact shadow supplements the directional shadow where objects meet the desk.
export function contact(
  parent: T.Object3D,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  alpha: number,
  round = false,
) {
  const { ctx, texture } = print(256)
  ctx.fillStyle = '#211005'
  ctx.shadowColor = '#211005'
  ctx.shadowBlur = 19
  ctx.beginPath()
  ctx.roundRect(32, 32, 192, 192, round ? 96 : 9)
  ctx.fill()
  const shade = decal(parent, texture, x, y, z, (w * 4) / 3, (h * 4) / 3)
  shade.userData.contactShadow = true
  shade.material.opacity = alpha
  return shade
}

export function randomSource(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
