import * as T from 'three'
import type { Album } from './Player'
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
import { courtyard, bay, facadeY, copingY } from './courtyard'
import { casement, deskEnds, poolside } from './motelDetails'

function walnut() {
  const rand = randomSource(419)
  const { ctx, texture } = print(2048, 1024)
  const grain = ctx.createImageData(2048, 1024)
  const { data } = grain
  for (let y = 0; y < 1024; y++) {
    const stripe = (rand() - 0.5) * 9
    for (let x = 0; x < 2048; x++) {
      const i = (2048 * y + x) * 4
      const t =
        y + Math.sin(x * 0.004 + y * 0.009) * 9 + Math.sin(x * 0.011 - y * 0.025) * 2.7 + 0.23 * Math.sin(x * 0.03)
      const fiber =
        Math.sin(t * 0.42) + 0.29 * Math.sin(t * 0.86) + 0.41 * Math.sin(t * 1.97 + Math.cos(x * 0.037))
      const tone = stripe + fiber * 3.8 + Math.sin(0.091 * t) * 4 + Math.sin(0.027 * t) * 6 + (rand() - 0.5) * 14
      data[i] = 176 + tone
      data[i + 1] = 111 + tone * 0.91
      data[i + 2] = 63 + tone * 0.66
      data[i + 3] = 255
    }
  }
  ctx.putImageData(grain, 0, 0)
  for (let i = 0; i < 6700; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,228,163,.07)' : 'rgba(65,33,8,.074)'
    ctx.fillRect(rand() * 2048, rand() * 1024, 4 + rand() ** 3 * 120, 0.33 + rand() * 0.66)
  }
  return texture
}

function pool() {
  // Low frequency swells distort two overlapping grids of caustics.
  return new T.ShaderMaterial({
    uniforms: {
      phase: { value: 0 }, porcelain: { value: 0 },
      bird: { value: new T.Vector3() }, ring: { value: new T.Vector2() },
    },
    vertexShader: `
      varying vec2 poolCoord;
      void main() {
        poolCoord = (modelMatrix*vec4(position,1.)).xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }
    `,
    fragmentShader: `
      uniform float phase;
      uniform float porcelain;
      uniform vec3 bird;
      uniform vec2 ring;
      varying vec2 poolCoord;
      float ripples(vec2 p) {
        vec2 base = floor(p);
        vec2 q = fract(p);
        float a = 3., b = 3.;
        for (int i=-1;i<=1;i++) for(int j=-1;j<=1;j++) {
          vec2 cell=vec2(float(i),float(j));
          vec2 c = base + cell;
          vec2 seed=vec2(dot(c,vec2(37.1,7.1)),dot(c,vec2(21.3,52.5)));
          vec2 delta = cell+.5+.39*sin(phase+6.28*fract(sin(seed)*1653.54))-q;
          float d=dot(delta,delta);
          b=min(b,max(a,d));
          a=min(a,d);
        }
        return 1.-smoothstep(.01,.148,b-a);
      }
      // Contact shadow, reflected vinyl and a broken wave train share
      // the float's world position, even as it drifts and turns.
      vec3 wake(vec3 water, vec2 local, vec2 slope, float distortion, vec3 tint) {
        float radius = length(local);
        float edge = radius-.79+distortion*.24;
        float shade = 1.-smoothstep(.16,.39,abs(radius-.6));
        float image = 1.-smoothstep(.16,.33,abs(length(local-.175*slope)-.6+distortion));
        float ripple = smoothstep(.78,1.,sin(59.*edge-3.4*phase)+distortion)
          * (1.-smoothstep(.025,.28,abs(edge)));
        return mix(water*(1.-.49*shade),tint,.32*image)+vec3(.16,.21,.2)*ripple;
      }
      void main() {
        vec2 p = poolCoord * vec2(2.,3.8);
        p += vec2(sin(2.1*p.y+phase)*.15, sin(1.9*p.x-phase)*.29);
        p.y+=.041*sin(8.*p.x+.21*phase);
        float c=ripples(p), d=ripples(p*1.22+vec2(.15,-.07));
        float w=.47+.21*sin(phase+p.x+sin(p.y))+.11*cos(p.y*1.6+phase);
        vec3 eye = cameraPosition - vec3(poolCoord,-1.37);
        vec3 water = mix(vec3(.003,.123,.181),vec3(.026,.396,.441),w);
        if (porcelain > 0.) {
          // Look through the ripples to a fixed ceramic grid on the pool floor.
          // The entire lining changes together. Reflections stay on the surface.
          vec3 ray = refract(-normalize(eye), vec3(0.,0.,1.), .75);
          vec2 floorUV = poolCoord + .6*ray.xy/max(.25,-ray.z);
          floorUV += .013*vec2(sin(p.y*2.3+phase)+.4*c,cos(p.x*2.8-phase)+.3*d);
          vec2 tileUV = floorUV / .156;
          vec2 cell = abs(fract(tileUV)-.5);
          vec2 blur = max(fwidth(tileUV)*.48, vec2(.012));
          vec2 seams = smoothstep(.472-blur,.49+blur,cell);
          float grout = max(seams.x,seams.y)*(1.-smoothstep(.22,.64,max(blur.x,blur.y)));
          float variation = fract(sin(dot(floor(tileUV),vec2(27.4,13.1)))*128.15);
          vec3 ceramic = vec3(.79,.46,.596)*(.9+.16*w+.046*variation);
          ceramic = mix(ceramic, vec3(.89,.824,.83), grout*.44);
          water = mix(water,ceramic,porcelain);
        }
        water += vec3(.27,.44,.37)*(.26*c+.14*d+.36*c*d);
        // Project the reflected ray onto the plane of the far row of rooms.
        float t=(${facadeY}-poolCoord.y)/max(.25,-eye.y);
        float x=poolCoord.x-eye.x*t+.104*sin(p.x*3.+phase)*sin(p.y*2.)+.078*c;
        float h=t*eye.z+.094*sin(p.y*6.+phase)+.07*d;
        float unit=mod(x,${bay});
        float room=mod(floor(x/${bay}),2.);
        float glass=(1.-smoothstep(.76,.91,abs(unit-2.63)))*(1.-smoothstep(.52,.76,abs(h-1.41)));
        float light=exp(-35.*abs(unit-1.434)-2.*abs(h-1.86));
        water *= mix(.69,.875,porcelain) + mix(.31,.125,porcelain)*smoothstep(0.,3.,h);
        water += vec3(.97,.436,.103)*(.28*glass*(1.-room)+.71*light)*(.56+c*.32+w*.38)*(1.-.67*porcelain);
        water += vec3(.12,.19,.22)*(.32*glass*room+.4*(1.-smoothstep(.02,.185,abs(h-2.56))));
        water *= .48+.52*smoothstep(0.,.27,min(min(6.16-abs(poolCoord.x),poolCoord.y-3.46),${copingY}-poolCoord.y));
        vec2 slope = eye.xy/max(.18,eye.z);
        float distortion = .074*(c-d)+.044*sin(6.*p.y+phase+1.6*sin(p.x));
        vec2 local = poolCoord-bird.xy;
        vec3 coral = vec3(.67,.046,.134);
        water = wake(water,local,slope,distortion,coral);
        water = wake(water,(poolCoord-ring)/.85,slope,-distortion,vec3(.49,.012,.04));
        vec2 head = local - 1.12*slope - mat2(cos(bird.z),sin(bird.z),-sin(bird.z),cos(bird.z))*vec2(.81,-.12);
        water = mix(water,coral,.23*(1.-smoothstep(.07,.34,length(head)+distortion)));
        gl_FragColor=vec4(water,1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

// Soft palm shadows from outside the window across the ends of the desk.
function shadeOnDesk(parent: T.Group) {
  const { ctx, texture } = print(1536, 896)
  ctx.fillStyle = '#1a1723'
  ctx.filter = 'blur(11px)'
  const frond = (x: number, y: number, angle: number, length: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle)
    ctx.scale(length / 560, length / 560)
    ctx.beginPath()
    ctx.moveTo(0, -10)
    ctx.quadraticCurveTo(291, -38, 554, 40)
    ctx.quadraticCurveTo(295, -25, 0, 12)
    ctx.fill()
    for (let i = 0; i < 15; i++) {
      const u = i * 33
      const v = (u / 560) ** 2 * 90 - u * 0.091
      const size = 199 * (1 - i / 18)
      for (const side of [-1, 1]) {
        ctx.beginPath()
        ctx.moveTo(u, v)
        ctx.quadraticCurveTo(u + size * 0.31, v + side * size * 0.71, u + size * 1.12, v + side * size * 0.78)
        ctx.quadraticCurveTo(u + size * 0.61, v + side * size * 0.53, u + 30, v)
        ctx.fill()
      }
    }
    ctx.restore()
  }
  frond(-78, 828, -0.46, 654)
  frond(-160, 700, -1.03, 496)
  frond(1602, 780, -2.68, 523)
  frond(1549, 83, 2.22, 409)
  frond(-19, -45, 0.71, 288)
  // Feather the edges which become visible at grazing angles.
  ctx.filter = 'none'
  ctx.globalCompositeOperation = 'destination-in'
  for (const axis of ['x', 'y']) {
    const fade = ctx.createLinearGradient(0, 0, axis === 'x' ? 1536 : 0, axis === 'y' ? 896 : 0)
    fade.addColorStop(0, 'transparent')
    fade.addColorStop(0.14, '#000')
    fade.addColorStop(0.86, '#000')
    fade.addColorStop(1, 'transparent')
    ctx.fillStyle = fade
    ctx.fillRect(0, 0, 1536, 896)
  }
  const shade = decal(parent, texture, 0, -0.68, 0.001, 8.8, 4.94)
  shade.material.opacity = 0.27
}

function windowSeat(parent: T.Group) {
  const trim = paint(0xfff4da)
  const recess = paint(0x473321)
  const wood = walnut()
  wood.wrapS = wood.wrapT = T.MirroredRepeatWrapping
  wood.repeat.set(11 / 16, 2)
  wood.offset.set(0.157, -1)
  const desk = new T.MeshPhongMaterial({ map: wood, specular: 0x242020, shininess: 17 })
  const top = piece(parent, new T.PlaneGeometry(2 * wallX, 16), desk, 0, -6.13, 0)
  top.castShadow = false
  casement(parent, trim, recess)
  // Beyond the window is a sunlit pool with a tile edge and striped lounge chairs.
  const water = pool()
  const edge = 6.16
  const near = 3.43
  const depth = copingY - near
  const mid = (near + copingY) / 2
  piece(parent, new T.PlaneGeometry(edge * 2, depth), water, 0, mid, -1.37)
  const concrete = paint(0xc7aa8c)
  const tileWall = paint(0x277587)
  const original = tileWall.color.clone(), porcelain = new T.Color(0xffc8df)
  function setPorcelain(amount: number) {
    if (water.uniforms.porcelain.value === amount) return
    water.uniforms.porcelain.value = amount
    tileWall.color.lerpColors(original, porcelain, amount)
  }
  poolside(parent, trim)
  courtyard(parent)
  for (const side of [-1, 1]) {
    block(parent, concrete, side * (edge + 1.1), mid, -1.354, 2.2, depth + 0.04, 0.294)
    block(parent, tileWall, side * edge, mid, -1.291, 0.066, depth, 0.164)
    block(parent, trim, side * (edge + 0.077), mid, -1.202, 0.249, depth, 0.042, 0.009)
  }
  block(parent, concrete, 0, 2.511, -1.284, 16, 1.84, 0.15)
  block(parent, concrete, 0, copingY + 1.75, -1.36, 16, 3.5, 0.307)
  block(parent, tileWall, 0, copingY, -1.291, edge * 2, 0.044, 0.167)
  const coping = new T.InstancedMesh(new T.BoxGeometry(0.393, 0.242, 0.044), trim, 31)
  const tile = new T.InstancedMesh(new T.BoxGeometry(0.094, 0.025, 0.152), tileWall, 124)
  const joint = new T.Matrix4()
  for (let i = 0; i < 31; i++) {
    coping.setMatrixAt(i, joint.makeTranslation((i - 15) * 0.398, copingY + 0.078, -1.199))
    for (let j = 0; j < 4; j++)
      tile.setMatrixAt(4 * i + j, joint.makeTranslation((4 * i + j - 61.5) * 0.0995, copingY - 0.022, -1.274))
  }
  parent.add(coping, tile)
  for (let i = -17; i <= 17; i++) {
    block(parent, trim, i * 0.402, 3.374, -1.202, 0.396, 0.29, 0.036, 0.012)
    block(parent, tileWall, i * 0.402, 3.465, -1.18, 0.396, 0.034, 0.008)
  }
  // The two ladder rails dip below the water line. Rubber feet sit on the coping.
  const chrome = metal()
  for (const x of [-2.38, -1.79]) {
    const curve = new T.CatmullRomCurve3([
      new T.Vector3(x, 3.276, -1.21),
      new T.Vector3(x, 3.34, -0.728),
      new T.Vector3(x, 3.54, -0.66),
      new T.Vector3(x, 3.696, -0.783),
      new T.Vector3(x, 3.704, -1.47),
    ])
    piece(parent, new T.TubeGeometry(curve, 40, 0.024, 12, false), chrome, 0, 0, 0)
    drum(parent, recess, x, 3.277, -1.174, 0.054, 0.028)
  }
  for (const z of [-1.262, -1.07]) block(parent, trim, -2.085, 3.695, z, 0.586, 0.108, 0.031, 0.012)
  shadeOnDesk(parent)
  return { water, setPorcelain }
}

function keySet(parent: T.Group) {
  const key = group(parent, -2.278, -1.49, 0.029)
  key.rotation.z = -0.21
  key.scale.setScalar(cm(10.8) / 1.08)
  key.position.z *= key.scale.z
  contact(key, 0.016, -0.016, -0.024, 0.93, 0.42, 0.47, true)
  const brass = metal(true)
  const red = paint(0xb9120c, 0.009)
  const shape = new T.Shape()
  shape.moveTo(-0.54, 0)
  shape.bezierCurveTo(-0.54, 0.102, -0.12, 0.3, 0, 0.3)
  shape.bezierCurveTo(0.12, 0.3, 0.54, 0.102, 0.54, 0)
  shape.bezierCurveTo(0.54, -0.102, 0.12, -0.3, 0, -0.3)
  shape.bezierCurveTo(-0.12, -0.3, -0.54, -0.102, -0.54, 0)
  const hole = new T.Path()
  hole.absarc(-0.425, 0, 0.037, 0, Math.PI * 2, true)
  shape.holes.push(hole)
  const fob = new T.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 3,
  })
  const tag = group(key)
  piece(tag, fob, red, 0, 0, -0.016)
  const { ctx, texture } = print(640, 400)
  ctx.strokeStyle = '#ffe0a9'
  ctx.fillStyle = '#fff2cf'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(105, 200)
  ctx.quadraticCurveTo(124, 144, 319, 58)
  ctx.quadraticCurveTo(539, 151, 584, 200)
  ctx.quadraticCurveTo(539, 249, 319, 342)
  ctx.quadraticCurveTo(125, 257, 105, 200)
  ctx.stroke()
  ctx.textAlign = 'center'
  ctx.font = 'bold 41px Georgia'
  ctx.fillText('MOTEL', 327, 144)
  ctx.font = '900 142px "Avenir Next Condensed", Impact, sans-serif'
  ctx.fillText('419', 328, 261)
  decal(tag, texture, 0, 0, 0.029, 1.08, 0.646)
  const back = print(640, 400)
  back.ctx.textAlign = 'center'
  back.ctx.fillStyle = '#ffefd6'
  back.ctx.font = '900 79px "Avenir Next Condensed", Impact, sans-serif'
  back.ctx.fillText('COME', 332, 194)
  back.ctx.fillText('AGAIN.', 332, 263)
  decal(tag, back.texture, 0, 0, -0.029, 1.08, 0.646).rotation.x = Math.PI
  rim(tag, brass, -0.425, 0, 0.027, 0.042, 0.008)
  const loop = rim(key, brass, -0.537, 0, 0.018, 0.12, 0.014)
  loop.rotation.x = 0.2
  const blade = group(key, -0.681, 0, -0.011)
  blade.rotation.z = 0.38
  rim(blade, brass, 0, 0, 0, 0.101, 0.037)
  block(blade, brass, -0.371, 0, 0, 0.54, 0.107, 0.028, 0.012)
  block(blade, brass, -0.158, 0, 0, 0.096, 0.179, 0.032, 0.013)
  block(blade, brass, -0.38, 0.024, 0.016, 0.517, 0.016, 0.009)
  for (let i = 0; i < 6; i++) {
    block(blade, brass, -0.265 - 0.066 * i, -0.048, 0, 0.062, 0.06 + (i % 3) * 0.027, 0.028, 0.008).rotation.z =
      Math.PI * 0.25
  }
  return { root: key, fob: tag }
}

const paperWidth = 2.04
const paperHeight = 3.24
const printHeight = 1440
export function stationery(parent: T.Group, album: Album) {
  // Drawing and hit testing share the longer sheet's coordinate system.
  const firstRow = 314
  const rowHeight = (printHeight - firstRow - 126) / album.tracks.length
  const slip = group(parent, 2.679, 0.015, 0.015)
  slip.rotation.z = -0.035
  contact(slip, 0.018, -0.015, -0.013, paperWidth, paperHeight, 0.31)
  const stock = paint(0xf3e8cb)
  const copies = block(slip, stock, 0.006, -0.012, -0.008, paperWidth, paperHeight, 0.012, 0.004)
  copies.rotation.z = 0.029
  const { ctx, texture } = print(900, printHeight)
  const sheet = piece(
    slip,
    new T.PlaneGeometry(paperWidth, paperHeight),
    new T.MeshLambertMaterial({ map: texture }),
    0,
    0,
    0.002,
  )
  const ink = '#262622',
    red = '#bc281d'
  let previous = ''
  function draw(index: number, hover: number, playing: boolean) {
    const signature = [index, hover, playing].join()
    if (previous === signature) return
    previous = signature
    ctx.fillStyle = '#fff8df'
    ctx.fillRect(0, 0, 900, printHeight)
    const rule = (y: number, w = 2) => ctx.fillRect(34, y, 832, w)
    const type = (s: string, font: string, x: number, y: number, width = 780) => {
      ctx.font = font
      ctx.fillText(s, x, y, width)
    }
    ctx.fillStyle = red
    ctx.textAlign = 'left'
    type('MOTEL', '900 italic 124px "Avenir Next Condensed", Impact, sans-serif', 47, 151, 430)
    type('419', 'italic bold 119px Georgia, serif', 477, 150, 216)
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.arc(771, 111, 44, Math.PI, 2 * Math.PI)
    ctx.strokeStyle = red
    ctx.stroke()
    for (let i = 0; i < 4; i++) ctx.fillRect(698 + 7 * i, 112 + 14 * i, 146 - i * 14, 7)
    rule(195, 6)
    rule(209)
    ctx.fillStyle = ink
    type(album.title, '900 69px "Avenir Next Condensed", Impact, sans-serif', 36, 285, 827)
    album.tracks.forEach((song, i) => {
      const y = firstRow + rowHeight * i + (rowHeight - 148) / 2
      const top = firstRow + rowHeight * i
      ctx.fillStyle = ink
      rule(top)
      if (hover === i) {
        ctx.fillStyle = '#f8e0c6'
        ctx.fillRect(34, top + 2, 832, rowHeight - 3)
      }
      ctx.fillStyle = i === index || hover === i ? red : ink
      type(String(i + 1).padStart(2, '0'), 'bold 44px Menlo, monospace', 49, y + 91)
      type(song.title, '800 73px "Avenir Next Condensed", Impact, sans-serif', 135, y + 100, 720)
      if (index === i) {
        ctx.save()
        ctx.translate(76, y + 75)
        ctx.rotate(-0.21)
        ctx.beginPath()
        ctx.ellipse(0, 0, 42, 36, 0, 0, Math.PI * 2)
        ctx.lineWidth = 6
        ctx.stroke()
        ctx.restore()
        if (playing) {
          for (let k = 0; k < 3; k++) ctx.fillRect(12 + k * 8, y + 59 - 5 * k, 5, 32 + 10 * k)
        }
      }
    })
    ctx.fillStyle = ink
    rule(firstRow + album.tracks.length * rowHeight)
    ctx.fillStyle = red
    type('TAO HAI', '900 56px "Avenir Next Condensed", Impact, sans-serif', 37, 1392)
    ctx.textAlign = 'right'
    type('33⅓ RPM', 'bold 40px Menlo, monospace', 865, 1390)
    rule(1412, 5)
    texture.needsUpdate = true
  }
  function row(uv: T.Vector2) {
    const i = Math.floor(((1 - uv.y) * printHeight - firstRow) / rowHeight)
    return i >= 0 && i < album.tracks.length ? i : -1
  }
  return { sheet, draw, row }
}

export function roomSet(album: Album) {
  const scene = new T.Scene()
  scene.background = new T.Color(0x8cd5df)
  const desk = group(scene)
  const { water, setPorcelain } = windowSeat(desk)
  const { phone, plant } = deskEnds(desk)
  const key = keySet(desk)
  const note = stationery(desk, album)
  const light = new T.DirectionalLight(0xfff4df, 2.07)
  light.position.set(-3.3, 3.8, 7)
  light.castShadow = true
  light.shadow.mapSize.set(2048, 2048)
  Object.assign(light.shadow.camera, { left: -5, right: 5, bottom: -4, top: 4, near: 0.5, far: 18 })
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.bias = -0.00012
  light.shadow.normalBias = 0.003
  light.shadow.radius = 3
  const sky = new T.HemisphereLight(0xfffdf8, 0xd1cad2, 1.42)
  scene.add(sky, light)
  return { scene, desk, key, note, light, water, setPorcelain, phone, plant }
}
