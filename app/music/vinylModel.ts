import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { Album } from './Player'
import { backPrint, labelPrint, print, runout, spinePrint } from './vinylPrint'

// Radial coordinates turn with the record. The light and viewing direction do not.
function lacquer(tracks: number) {
  return new T.ShaderMaterial({
    uniforms: {
      etching: { value: runout() },
      trackCount: { value: tracks },
      mouth: { value: 1 },
      spin: { value: 0 },
    },
    vertexShader: `
      varying vec3 local, surface, eye, radial;
      void main() {
        local = position;
        vec4 point = modelViewMatrix * vec4(position, 1.);
        surface = normalMatrix * normal;
        radial = normalMatrix * vec3(position.xy, 0.);
        eye = -point.xyz;
        gl_Position = projectionMatrix * point;
      }
    `,
    fragmentShader: `
      uniform sampler2D etching;
      uniform float mouth, spin, trackCount;
      varying vec3 local, surface, eye, radial;
      void main() {
        vec3 n = normalize(surface), v = normalize(eye), r = normalize(radial);
        float radius = length(local.xy) / .96;
        vec3 light = reflect(-v, n);
        // A pair of broad studio lights reflected by the circular cutting grooves.
        vec3 strip = normalize(vec3(.84, .54, .45) + v);
        vec3 fill = normalize(vec3(-.5, .82, .38) + v);
        float key = abs(dot(r, normalize(strip - dot(strip,n) * n)));
        float secondary = abs(dot(r, normalize(fill - dot(fill,n) * n)));
        float shine = .05 * pow(key, 12.) + .22 * pow(key, 156.) + .052 * pow(secondary, 32.);
        float edge = pow(1. - max(dot(n,v),0.), 3.);
        float reflection = pow(max(dot(light, normalize(vec3(.3,.65,1.))),0.), 20.);
        // Filter the grooves as they get narrower than a pixel.
        float bands = smoothstep(.55,.56,radius) * (1. - smoothstep(.935,.945,radius));
        float density = length(vec2(dFdx(radius), dFdy(radius)));
        float groove = cos(6.283185 * radius * 47.) * (1. - smoothstep(.36,.56,density*47.));
        groove += .43 * cos(6.283185 * radius * 27.) * (1. - smoothstep(.36,.56,density*27.));
        float positionOnSide = (.895 - length(local.xy)) / .35 * trackCount;
        float gap = abs(positionOnSide - clamp(floor(positionOnSide+.5),1.,max(1.,trackCount-1.)));
        float tracks = trackCount < 2. ? 1. : smoothstep(.012,.063,gap);
        vec3 color = vec3(.007,.0075,.009) + vec3(.92,.96,1.) * shine * (.48+.52*bands)
          + .024*reflection + edge*.14;
        color *= mix(1., (.94 + groove*.40) * (.45+.55*tracks), bands);
        vec2 face = local.z < 0. ? vec2(-local.x, local.y) : local.xy;
        float stamp = texture2D(etching, face / 1.92 + .5).a;
        color += .47 * stamp;
        float x = local.x * cos(spin) - local.y * sin(spin);
        color *= .38 + .62 * smoothstep(0.,.09,x-mouth);
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }
    `,
  })
}

function paper(map: T.Texture) {
  map.anisotropy = 4
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshPhongMaterial({ map, specular: 0x32302d, shininess: 26 })
}

function slab(w: number, h: number, d: number, material: T.Material, radius: number) {
  return new T.Mesh(new RoundedBoxGeometry(w, h, d, 2, radius), material)
}

function facing(parent: T.Group, width: number, height: number, map: T.Texture, depth: number, back = false) {
  const mesh = new T.Mesh(new T.PlaneGeometry(width, height), paper(map))
  mesh.position.z = depth
  if (back) mesh.rotation.y = Math.PI
  parent.add(mesh)
  return mesh
}

function jacket(album: Album, cover: HTMLImageElement, images: HTMLImageElement[]) {
  const group = new T.Group()
  const card = new T.MeshPhongMaterial({ color: 0xeee8db })
  const lining = new T.MeshPhongMaterial({ color: 0xafa692 })
  // Print directly on the outside faces. A second plane over the card fights
  // for depth at room distance, especially at grazing angles.
  const photo = new T.Texture(cover)
  photo.needsUpdate = true
  const front = paper(photo)
  const back = paper(backPrint(album, images))
  for (const side of [-1, 1]) {
    const surfaces = [card, card, card, card, side === 1 ? front : card, side === -1 ? back : card]
    const sheet = new T.Mesh(new RoundedBoxGeometry(2, 2, .013, 2, .005), surfaces)
    sheet.position.z = side * .032
    const seam = slab(1.993, .018, .052, lining, .005)
    seam.position.y = side * .99
    group.add(sheet, seam)
  }
  const spine = slab(.017, 2, .077, new T.MeshPhongMaterial({ color: 0xc72219 }), .006)
  spine.position.x = -.997
  group.add(spine)
  const title = facing(group, 1.992, .075, spinePrint(album), 0)
  title.position.x = -1.006
  title.rotation.set(0, -Math.PI / 2, -Math.PI / 2)
  return { group, front, photo }
}

function pressing(album: Album, images: HTMLImageElement[]) {
  const group = new T.Group()
  // Revolve the cross section around the bore, including the raised rim and label seat.
  const profile = [[.024,.007],[.027,.011],[.041,.011],[.055,.009],[.407,.009],
    [.414,.012],[.421,.012],[.427,.008],[.45,.008],[.46,.0065],[.9,.0065],
    [.92,.009],[.938,.012],[.952,.012],[.959,.008],[.96,0]]
  const points = [...profile.slice(0,-1).map(([x,z]) => new T.Vector2(x,-z)),
    ...profile.slice().reverse().map(([x,z]) => new T.Vector2(x,z)),new T.Vector2(.024,-.007)]
  const body = new T.LatheGeometry(points, 192).rotateX(Math.PI / 2)
  const gloss = lacquer(album.tracks.length)
  group.add(new T.Mesh(body, gloss))
  const stickers = images.map((img, i) => [
    labelPrint(album, i, img, false), labelPrint(album, i, img, true),
  ])
  const labels = [0,1].map(side => {
    const label = new T.Mesh(new T.RingGeometry(.0245,.409,160), paper(stickers[0][side]))
    label.position.z = side ? -.0121 : .0121
    if (side) label.rotation.y = Math.PI
    group.add(label)
    return label
  })
  function change(index: number) {
    labels.forEach((mesh, side) => { mesh.material.map = stickers[index][side] })
  }
  return { group, change, gloss, stickers }
}

// Two soft contact shadows under the upright sleeve and disc, on the same paper as the page.
function shadow() {
  const { ctx, texture } = print(512, 128)
  ctx.scale(1, .25)
  const fade = ctx.createRadialGradient(256,256,0,256,256,256)
  fade.addColorStop(0,'rgba(33,20,15,.47)')
  fade.addColorStop(.44,'rgba(49,29,17,.21)')
  fade.addColorStop(1,'rgba(49,29,17,0)')
  ctx.fillStyle = fade
  ctx.fillRect(0,0,512,512)
  return new T.Mesh(new T.PlaneGeometry(1,1), new T.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false,
  }))
}

export function makeRecord(album: Album, cover: HTMLImageElement, images: HTMLImageElement[]) {
  const rig = new T.Group()
  const sleeve = jacket(album, cover, images)
  const vinyl = pressing(album, images)
  rig.add(sleeve.group, vinyl.group)
  const scene = new T.Scene()
  const shade = shadow()
  const spot = shadow()
  scene.add(rig, shade, spot)
  const key = new T.DirectionalLight(0xfff7ee, 1.83)
  key.position.set(-3, 4, 6)
  const bounce = new T.DirectionalLight(0xe9f0ff, .94)
  bounce.position.set(4, 1, 3)
  scene.add(new T.HemisphereLight(0xffffff, 0xf0ece6, 1.44), key, bounce)
  const film = print(768)
  film.texture.generateMipmaps = false
  film.texture.minFilter = T.LinearFilter

  // The silent film and animated prints share the same sleeve texture.
  function screen(source: HTMLElement | null) {
    sleeve.front.map = source ? film.texture : sleeve.photo
    if (!source) return
    const ctx = film.ctx
    const art = source.querySelector('canvas')
    if (art) {
      ctx.drawImage(art, 0, 0)
      film.texture.needsUpdate = true
      return
    }
    const video = source.querySelector('video')
    ctx.fillStyle = '#480709'
    ctx.fillRect(0, 0, 768, 768)
    if (video && video.readyState >= 2) {
      const scale = Math.min(video.videoWidth, video.videoHeight)
      ctx.drawImage(video, (video.videoWidth-scale)/2, (video.videoHeight-scale)/2, scale, scale, 0, 0, 768, 768)
    }
    const words = source.querySelectorAll('.cuttype span')
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff7ef'
    ctx.font = words.length === 1 ? 'italic 170px Georgia, serif' : '900 186px "Avenir Next Condensed", Impact, sans-serif'
    words.forEach((el, i) => {
      ctx.globalAlpha = el.classList.contains('lit') ? 1 : .32
      ctx.fillText(el.textContent ?? '', 384, 450 + (i-(words.length-1)/2)*160, 703)
    })
    ctx.globalAlpha = 1
    ctx.font = 'bold 23px Menlo, monospace'
    source.querySelectorAll('.cutmarks span').forEach((el, i) => {
      ctx.textAlign = i ? 'right' : 'left'
      ctx.fillText(el.textContent ?? '', i ? 722 : 46, 700)
    })
    ctx.strokeStyle = '#ffcbbb70'
    ctx.lineWidth = 2
    ctx.setLineDash([9, 7])
    ctx.beginPath()
    for (const y of [46, 722]) {
      ctx.moveTo(46, y)
      ctx.lineTo(722, y)
    }
    ctx.stroke()
    film.texture.needsUpdate = true
  }

  function dispose() {
    const maps = new Set<T.Texture>([sleeve.photo, film.texture, vinyl.gloss.uniforms.etching.value, ...vinyl.stickers.flat()])
    scene.traverse(obj => {
      if (!(obj instanceof T.Mesh)) return
      obj.geometry.dispose()
      for (const material of new Set(Array.isArray(obj.material) ? obj.material : [obj.material])) {
        if (material.map) maps.add(material.map)
        material.dispose()
      }
    })
    maps.forEach(map => map.dispose())
  }
  return { scene, rig, vinyl, sleeve, shade, spot, screen, dispose }
}
