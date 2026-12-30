import * as T from 'three'
import { block, cm, contact, decal, drum, group, metal, paint, piece, rim } from './motelParts'
import { print } from './vinylPrint'

// The writing belongs to the object, so it follows the camera and the room light.
function lettering(parent: T.Group, words: string, width: number, y: number, z: number) {
  const { ctx, texture } = print(512, 96)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff2cd'
  ctx.font = '900 69px "Avenir Next Condensed", Impact, sans-serif'
  ctx.fillText(words, 256, 74, 494)
  return decal(parent, texture, 0, y, z, width, width * 96 / 512)
}

export function glassesCase(desk: T.Group) {
  const root = group(desk, 4.325, -.269, 0)
  root.rotation.z = -.23
  const w = cm(16.4)
  contact(root, .01, -.01, .003, w, .542, .42)
  block(root, paint(0x8d1518), 0, 0, .05, w, .56, .099, .048)
  block(root, paint(0xd32424), 0, 0, .135, w, .56, .149, .067)
  lettering(root, 'EXACTLY MY TYPE', .676, -.13, .211)
  block(root, metal(true), 0, -.277, .093, .128, .021, .05, .009)
  return root
}

export function iceBucket(desk: T.Group) {
  const root = group(desk, -4.91, -1.45, 0)
  root.rotation.z = .21
  const h = cm(14), r = cm(7.8)
  const tin = metal(), red = paint(0xb91a16, .25)
  contact(root, .02, -.02, .003, r * 1.78, r * 1.78, .46, true)
  const shell = new T.CylinderGeometry(r, .79 * r, h, 64, 1, true).rotateX(Math.PI / 2)
  red.side = T.DoubleSide
  piece(root, shell, red, 0, 0, h / 2)
  drum(root, paint(0x762220), 0, 0, h * .73, .929 * r, .051)
  rim(root, red, 0, 0, h, r, .034)
  rim(root, red, 0, 0, h - .061, r, .011)
  rim(root, red, 0, 0, .024, .79 * r, .019)
  const handle = new T.TorusGeometry(r + .035, .012, 8, 40, Math.PI)
  piece(root, handle, tin, 0, 0, h * .83).rotation.x = Math.PI + 1.12
  const stamp = lettering(root, 'OUT BACK', .55, -.457, h * .54)
  stamp.rotation.x = Math.PI / 2 + .105
  // Curl the printed label around the taper of the bucket.
  const mesh = new T.PlaneGeometry(.55, .103, 20, 1)
  const pos = mesh.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const a = pos.getX(i) / .457
    pos.setXYZ(i, .457 * Math.sin(a), pos.getY(i), .457 * (Math.cos(a) - 1))
  }
  mesh.computeVertexNormals()
  stamp.geometry.dispose()
  stamp.geometry = mesh
  const ice = new T.MeshPhongMaterial({color:0xbfeff2, opacity:.86, transparent:true, specular:0xffffff, shininess:19})
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI * .65, radius = i < 7 ? .305 : .123
    const cube = block(root, ice, Math.cos(a)*radius, Math.sin(a)*radius, h * (i < 7 ? .87 : .99), .196, .214, .212, .031)
    cube.rotation.set(.16 + .24 * Math.sin(i), .32 * Math.cos(i), a)
  }
  return root
}

export function cassette(desk: T.Group) {
  const root = group(desk, -.565, -2.04, 0)
  root.rotation.z = -.053
  const w = cm(29), h = cm(11.6), depth = cm(7)
  const red = paint(0xb6191a), bright = paint(0xe73629), dark = paint(0x6b1114)
  const steel = metal()
  contact(root, .012, -.018, .003, w, depth, .48)
  block(root, red, 0, 0, h/2, w, depth, h, .054)
  for (const s of [-1, 1]) {
    block(root, dark, s*.63, 0, h + .076, .051, .075, .176, .018)
    const speaker = group(root, s*.599, -depth/2, h/2)
    speaker.rotation.x = Math.PI / 2
    drum(speaker, dark, 0, 0, .006, .284, .036)
    rim(speaker, bright, 0, 0, .032, .27, .012)
    drum(speaker, red, 0, 0, .03, .233, .025)
    for (let i=0; i<6; i++) rim(speaker, dark, 0, 0, .045, .09 + i*.025, .005)
    drum(speaker, bright, 0, 0, .044, .072, .018)
  }
  block(root, red, 0, 0, h+.166, 1.31, .082, .061, .021)
  block(root, dark, 0, -.223, .37, .559, .026, .48, .015)
  block(root, red, 0, -.238, .37, .539, .012, .457, .014)
  block(root, paint(0x332622), 0, -.246, .456, .385, .01, .097)
  for (const s of [-1,1]) drum(root, steel, s*.12, -.256, .456, .036, .012).rotation.x = Math.PI/2
  lettering(root, 'SAVE ME THIS DANCE', .473, -.247, .288).rotation.x = Math.PI/2
  for (let i=0; i<6; i++) block(root, i === 0 ? bright : steel, i*.096-.24, -.117, h+.009, .085, .114, .044, .008)
  drum(root, steel, .762, -.056, h+.028, .068, .055)
  return root
}

export function serviceBell(desk: T.Group) {
  const root = group(desk, 1.029, -1.99, 0)
  const steel = metal(), red = paint(0xce1714, .23), r = cm(5.3)
  contact(root, 0, -.012, .003, r*2, r*2, .51, true)
  drum(root, paint(0x311914), 0, 0, .03, r, .058)
  drum(root, red, 0, 0, .068, r, .054, r*.927)
  rim(root, steel, 0, 0, .106, r*.85, .013)
  const dome = new T.SphereGeometry(r*.843, 48, 21, 0, 2*Math.PI, 0, Math.PI/2).rotateX(Math.PI/2)
  piece(root, dome, red, 0, 0, .112)
  drum(root, steel, 0, 0, .396, .084, .045, .059)
  const button = group(root, 0, 0, .428)
  drum(button, steel, 0, 0, .025, .031, .15)
  drum(button, steel, 0, 0, .104, .112, .037, .106)
  rim(button, steel, 0, 0, .119, .103, .008)
  return {root, button}
}
