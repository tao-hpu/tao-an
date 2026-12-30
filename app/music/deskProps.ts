import * as T from 'three'
import { group, block, piece, drum, contact, rim, decal, paint, metal, randomSource, cm } from './motelParts'
import { print } from './vinylPrint'

const tau = 2 * Math.PI
const heavy = '"Avenir Next Condensed", Impact, "Arial Narrow", sans-serif'

export function glassOfIce(parent: T.Group) {
  const glass = group(parent, -3.969, -1.508, 0.004)
  glass.scale.setScalar(cm(8.8) / 0.7)
  contact(glass, 0.05, -0.064, 0.001, 0.734, 0.73, 0.46, true)
  const wet = new T.MeshPhongMaterial({ color: 0x70391a, transparent: true, opacity: 0.35, depthWrite: false })
  rim(glass, wet, 0.112, -0.14, 0.004, 0.326, 0.021)
  const mat = (color: number, opacity: number) =>
    new T.MeshPhongMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      side: T.DoubleSide,
      specular: 0xffffff,
      shininess: 77,
    })
  const clear = mat(0xd7fbff, 0.14),
    water = mat(0x68bfcf, 0.27),
    glint = mat(0xffffff, 0.76)
  const profile = [
    [0, 0],
    [0.292, 0],
    [0.312, 0.035],
    [0.35, 0.759],
    [0.329, 0.759],
    [0.29, 0.099],
    [0, 0.099],
  ]
  const wall = piece(
    glass,
    new T.LatheGeometry(
      profile.map(([x, y]) => new T.Vector2(x, y)),
      80,
    ).rotateX(Math.PI / 2),
    clear,
    0,
    0,
    0,
  )
  wall.renderOrder = 4
  for (const [r, z] of [
    [0.31, 0.022],
    [0.309, 0.075],
    [0.34, 0.757],
    [0.339, 0.743],
  ]) {
    rim(glass, glint, 0, 0, z, r, 0.009).renderOrder = 5
  }
  const surface = 0.507
  drum(glass, water, 0, 0, (surface + 0.102) / 2, 0.29, surface - 0.102, 0.312).renderOrder = 1
  rim(glass, glint, 0, 0, surface, 0.312, 0.006).renderOrder = 3

  const ice = Array.from({ length: 4 }, (_, i) => {
    const cube = block(glass, mat(i % 2 ? 0xbce4ef : 0xeaffff, 0.63), 0, 0, 0, 0.174, 0.167, 0.185, 0.031)
    cube.renderOrder = 2
    const facets = new T.LineSegments(
      new T.EdgesGeometry(new T.BoxGeometry(0.156, 0.15, 0.166)),
      new T.LineBasicMaterial({ color: 0xf2feff, transparent: true, opacity: 0.69, depthWrite: false }),
    )
    facets.renderOrder = 3
    cube.add(facets)
    block(cube, glint, -0.012, 0.052, 0.092, 0.088, 0.012, 0.003, 0.001).renderOrder = 3
    return cube
  })

  // Condensation is pinned to the glass. Inside, small streams start at separate nucleation sites.
  const rnd = randomSource(617)
  const bubbles = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 8),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec3 normalView;
      void main(){
        normalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.);
      }`,
      fragmentShader: `
      varying vec3 normalView;
      void main(){
        vec3 n=normalize(normalView);
        float rim = 1.-smoothstep(.22,.82,abs(n.z));
        float glint = smoothstep(.66,.97,dot(n,vec3(-.5,.5,.707)));
        gl_FragColor = vec4(mix(vec3(.06,.29,.38),vec3(1.),min(1.,rim+glint)),.36+.57*rim+.62*glint);
        #include <colorspace_fragment>
      }`,
    }),
    36,
  )
  bubbles.instanceMatrix.setUsage(T.DynamicDrawUsage)
  bubbles.renderOrder = 3
  // The enclosing glass handles picking. Bubble positions change every frame.
  bubbles.raycast = () => {}
  bubbles.frustumCulled = false
  glass.add(bubbles)
  const fizz = Array.from({ length: bubbles.count }, (_, j) => {
    const a = ((j % 7) * tau) / 7 + 0.31,
      r = j % 7 === 0 ? 0.06 : 0.254
    return {
      x: Math.cos(a) * r,
      y: Math.sin(a) * r,
      rate: 0.39 + 0.23 * rnd(),
      phase: rnd(),
      size: 0.01 + 0.013 * rnd(),
    }
  })
  const instance = new T.Matrix4()
  function update(time: number) {
    const melt = 1 - 0.22 * Math.min(1, time / 160)
    const drift = 0.35 * Math.sin(0.47 * time) + 0.094 * Math.sin(1.25 * time)
    ice.forEach((cube, i) => {
      const phase = (i * tau) / 4
      const a = phase + 0.36 + drift
      const wave = Math.sin(time * 1.84 + phase)
      const radius = 0.168 + 0.005 * Math.sin(time * 1.04 + phase)
      cube.scale.setScalar(melt)
      cube.position.set(Math.cos(a) * radius, Math.sin(a) * radius, surface - 0.052 * melt + 0.011 * wave)
      cube.rotation.set(
        0.14 * wave,
        0.14 * Math.cos(time * 1.47 + phase),
        a + 0.37 * Math.sin(time * (0.75 + i * 0.09) + phase),
      )
    })
    fizz.forEach(({ x, y, rate, phase, size }, j) => {
      const u = (time * rate + phase) % 1
      const r =
        size * (0.62 + 0.38 * u) * T.MathUtils.smoothstep(u, 0, 0.11) * (1 - T.MathUtils.smoothstep(u, 0.93, 1))
      const h = 0.117 + (surface - 0.119) * (0.65 * u + 0.35 * u * u)
      instance
        .makeScale(r, r, r)
        .setPosition(x + 0.01 * Math.sin(phase * tau + u * 11), y + 0.008 * Math.cos(u * 13 + j), h)
      bubbles.setMatrixAt(j, instance)
    })
    bubbles.instanceMatrix.needsUpdate = true
  }
  update(0)
  const beads = new T.InstancedMesh(new T.SphereGeometry(1, 8, 6), glint, 26)
  for (let j = 0; j < beads.count; j++) {
    const a = rnd() * tau,
      h = 0.1 + rnd() * 0.55,
      r = 0.31 + 0.054 * h,
      size = 0.004 + 0.008 * rnd()
    beads.setMatrixAt(
      j,
      new T.Matrix4().makeScale(size, size, size * 1.24).setPosition(r * Math.cos(a), r * Math.sin(a), h),
    )
  }
  beads.renderOrder = 5
  glass.add(beads)
  const lipstick = mat(0xba0e25, 0.86)
  for (const [z, thickness] of [
    [0.747, 0.019],
    [0.717, 0.009],
  ]) {
    const mark = piece(glass, new T.TorusGeometry(0.349, thickness, 8, 22, 0.56), lipstick, 0, 0, z)
    mark.rotation.z = -0.95
    mark.renderOrder = 6
  }
  return { glass, update }
}

export function cuffButton(parent: T.Group) {
  const button = group(parent, -3.361, -1.93, 0.012)
  button.scale.setScalar(cm(1.8) / 0.23)
  const bone = paint(0xffecd2, 0.32)
  contact(button, 0.012, -0.012, -0.007, 0.223, 0.226, 0.44, true)
  drum(button, bone, 0, 0, 0.007, 0.115, 0.027)
  rim(button, bone, 0, 0, 0.025, 0.094, 0.014)
  for (const x of [-0.027, 0.027])
    for (const y of [-0.027, 0.027]) drum(button, paint(0x674232), x, y, 0.022, 0.012, 0.006)
  const points = [
    [0.027, 0.027, 0.03],
    [-0.04, 0.028, 0.047],
    [-0.062, 0.06, 0.04],
    [-0.193, 0.063, 0.005],
    [-0.247, -0.034, 0.006],
    [-0.16, -0.087, 0.006],
    [-0.071, -0.139, 0.007],
    [-0.173, -0.23, 0.005],
  ].map((p) => new T.Vector3(...p))
  piece(button, new T.TubeGeometry(new T.CatmullRomCurve3(points), 48, 0.008, 6, false), paint(0xa60d0b), 0, 0, 0)
  return button
}

export function privacy(parent: T.Group) {
  const root = group(parent, -1.29, 1.48, 0.026)
  root.rotation.z = -Math.PI / 2 + 0.11
  root.scale.setScalar(0.74)
  const hook = metal(true)
  drum(root, hook, -0.55, 0, 0, 0.1, 0.056)
  drum(root, hook, -0.55, 0, 0.168, 0.034, 0.354)
  drum(root, hook, -0.55, 0, 0.344, 0.063, 0.045)
  contact(root, 0.014, -0.024, -0.021, 1.523, 0.556, 0.31)
  const card = group(root)
  const shape = new T.Shape()
  shape.moveTo(-0.51, -0.291)
  shape.lineTo(0.69, -0.291)
  shape.quadraticCurveTo(0.762, -0.291, 0.762, -0.219)
  shape.lineTo(0.762, 0.22)
  shape.quadraticCurveTo(0.762, 0.291, 0.69, 0.291)
  shape.lineTo(-0.51, 0.291)
  shape.absarc(-0.51, 0, 0.291, Math.PI / 2, Math.PI * 1.5, false)
  const hole = new T.Path()
  hole.absarc(-0.516, 0, 0.158, 0, tau, true)
  shape.holes.push(hole)
  piece(card, new T.ExtrudeGeometry(shape, { depth: 0.021, bevelEnabled: false }), paint(0xf7d5a3), 0, 0, -0.01)
  for (const sign of [-1, 1]) {
    const { ctx, texture } = print(1024, 384)
    ctx.fillStyle = sign === 1 ? '#0e5957' : '#bf170e'
    ctx.fillRect(0, 0, 1024, 384)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(187, 192, 105, 0, tau)
    ctx.fill()
    ctx.fillRect(0, 173, 185, 10)
    ctx.beginPath()
    ctx.moveTo(187, 0)
    ctx.arc(187, 192, 191, -Math.PI / 2, -Math.PI * 1.5, true)
    ctx.lineTo(0, 384)
    ctx.lineTo(0, 0)
    ctx.fill()
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = '#ffedc5'
    ctx.textAlign = 'center'
    ctx.translate(666, 192)
    ctx.rotate(-Math.PI / 2)
    ctx.font = '900 105px ' + heavy
    ctx.fillText(sign === 1 ? 'DO NOT' : 'PLEASE', 0, -87, 320)
    ctx.fillText('DISTURB', 0, 23, 327)
    ctx.fillRect(-132, 75, 264, 4)
    ctx.font = 'bold 41px Georgia,serif'
    ctx.fillText('MOTEL 419', 0, 151, 286)
    const label = decal(card, texture, -0.02, 0, sign * 0.012, 1.56, 0.58)
    if (sign < 0) label.rotation.x = Math.PI
  }
  return { root, card }
}

export function shades(parent: T.Group, amber: boolean) {
  const frame = group(parent, amber ? -4.371 : 4.357, amber ? 1.204 : -.161, amber ? .113 : .301)
  frame.scale.setScalar(cm(14.5) / 1.09)
  frame.rotation.z = amber ? -0.083 : -0.32
  const rimMat = amber ? metal(true) : paint(0x1f1712, 0.36)
  // Map the reflected view direction on a shallow convex lens. A broad sky,
  // the window reveal and the pool light move with the eye, without a second render.
  const lens = new T.ShaderMaterial({
    uniforms: {
      tint: { value: new T.Color(amber ? 0x522119 : 0x0d1824) },
      gleam: { value: 0 },
    },
    vertexShader: `
      varying vec3 world, lensNormal;
      varying vec2 pane;
      void main() {
        world = (modelMatrix * vec4(position, 1.)).xyz;
        pane = position.xy / vec2(.24, .19);
        lensNormal = mat3(modelMatrix) * vec3(.29*pane.x, .33*pane.y-.16, 1.);
        gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
      }`,
    fragmentShader: `
      uniform vec3 tint;
      uniform float gleam;
      varying vec3 world, lensNormal;
      varying vec2 pane;
      void main() {
        vec3 eye = normalize(cameraPosition - world);
        vec3 normal = normalize(lensNormal);
        vec3 ray = reflect(-eye, normal);
        float angle = 1. - clamp(dot(eye, normal), 0., 1.);
        vec2 hit = world.xz + ray.xz * ((1.91-world.y) / max(.04,ray.y));
        float edge = 1.-smoothstep(4.46,4.79,abs(hit.x));
        float post = min(abs(hit.x+4.18),abs(hit.x-3.43));
        float windowLight = edge * smoothstep(.02,.106,post) * smoothstep(.12,.42,hit.y) * smoothstep(.04,.31,ray.y);
        vec3 pool = vec3(.023,.23,.28);
        vec3 horizon = vec3(.94,.59,.31);
        vec3 sky = mix(horizon, vec3(.19,.34,.5),smoothstep(.13,.87,ray.z));
        vec3 light = mix(pool, vec3(.085,.122,.135), smoothstep(-.23,.015,ray.z));
        light = mix(light, sky, smoothstep(.045,.18,ray.z));
        vec3 room = mix(vec3(.015,.008,.011),vec3(.22,.132,.071),smoothstep(.48,1.,ray.z));
        vec3 body = tint * (1.17-.69 * smoothstep(-.75,.98,pane.y));
        float glint = exp(-39.*pow(abs(ray.z-.17),2.)-9.*pow(abs(ray.x+.24),2.));
        vec3 reflected = mix(room,light,windowLight) * (.28+.48*angle);
        vec3 c = body + reflected + horizon*glint*(.21+.57*gleam)*windowLight;
        c += vec3(.055,.052,.05)*gleam + vec3(.094,.07,.05)*pow(angle,3.);
        gl_FragColor = vec4(c,1.);
        #include <colorspace_fragment>
      }`,
  })
  for (const s of [-1, 1]) {
    const edge = new T.Shape()
    edge.moveTo(-0.238, 0.143)
    edge.bezierCurveTo(-0.258, -0.191, -0.046, -0.248, 0.124, -0.167)
    edge.quadraticCurveTo(0.233, -0.12, 0.223, 0.119)
    edge.quadraticCurveTo(0.132, 0.234, -0.238, 0.143)
    const glass = group(frame, s * 0.281, 0, 0.002)
    glass.scale.x = -s
    piece(
      glass,
      new T.ExtrudeGeometry(edge, {
        depth: 0.026,
        bevelSize: amber ? 0.009 : 0.025,
        bevelThickness: 0.012,
        bevelSegments: 3,
      }),
      rimMat,
      0,
      0,
      0,
    )
    const face = piece(glass, new T.ShapeGeometry(edge), lens, 0, 0, 0.042)
    face.scale.set(0.972, 0.957, 1)
    block(glass, metal(true), -0.192, 0.125, 0.049, 0.041, 0.018, 0.012, 0.004)
    const arm = block(frame, rimMat, 0.099 * s, -0.015, -0.082, 0.866, 0.051, 0.043, 0.013)
    arm.rotation.z = s * 0.29
  }
  block(frame, rimMat, 0, 0.063, 0.013, 0.174, 0.043, 0.034, 0.016)
  contact(frame, 0.008, -0.014, -0.11, 1.128, 0.46, 0.4)
  return { frame, reflect(gleam: number) {
    lens.uniforms.gleam.value = gleam
  } }
}

export function sunscreen(parent: T.Group) {
  const tube = group(parent, 4.183, -1.308, 0.176)
  tube.scale.setScalar(cm(16.3) / 1.36)
  tube.position.z *= tube.scale.z
  tube.rotation.z = -0.335
  contact(tube, 0.01, -0.02, -0.173, 0.48, 1.05, 0.36)
  const gold = paint(0xffaa33, 0.25),
    cap = paint(0xb52012, 0.17)
  const shell = new T.CylinderGeometry(0.252, 0.157, 0.92, 44)
  const v = shell.attributes.position
  for (let i = 0; i < v.count; i++) v.setZ(i, v.getZ(i) * (1 - (v.getY(i) + 0.46) ** 2))
  shell.computeVertexNormals()
  piece(tube, shell, gold, 0, 0.064, 0)
  block(tube, gold, 0, 0.526, 0, 0.527, 0.044, 0.049, 0.011)
  const neck = drum(tube, cap, 0, -0.45, 0, 0.152, 0.147)
  neck.rotation.x = Math.PI / 2
  const lid = group(tube, 0, -0.527, -0.123)
  drum(lid, cap, 0, -0.133, 0.009, 0.15, 0.048)
  rim(lid, cap, 0, -0.133, 0.031, 0.119, 0.006)
  const { ctx, texture } = print(256, 486)
  ctx.fillStyle = '#b01b10'
  ctx.textAlign = 'center'
  ctx.beginPath()
  ctx.arc(128, 95, 62, Math.PI, tau)
  ctx.fill()
  for (let i = 0; i < 4; i++) ctx.fillRect(64 + i * 5, 101 + 15 * i, 128 - 10 * i, 8)
  ctx.font = '900 50px ' + heavy
  ctx.fillText('SPF', 128, 220)
  ctx.font = '900 99px ' + heavy
  ctx.fillText('50', 128, 309)
  ctx.font = 'bold italic 33px Georgia'
  ctx.fillText('Apply', 128, 372)
  ctx.fillText('generously.', 128, 413)
  const geo = new T.PlaneGeometry(0.32, 0.74, 16, 18),
    pos = geo.attributes.position
  for (let j = 0; j < pos.count; j++) {
    const x = pos.getX(j),
      y = pos.getY(j),
      r = 0.157 + (0.095 * (y + 0.46)) / 0.92
    pos.setZ(j, Math.sqrt(Math.max(0, r * r - x * x)) * (1 - (y + 0.46) ** 2) + 0.004)
  }
  piece(tube, geo, new T.MeshLambertMaterial({ map: texture, transparent: true, depthWrite: false }), 0, 0.064, 0)
  return { tube, lid }
}

export function napkin(parent: T.Group) {
  const base = group(parent, 2.565, -2.193, 0.036)
  base.rotation.z = -0.14
  const shadow = contact(base, 0.02, -0.023, -0.03, 1.22, 0.893, 0.31)
  const note = group(base, 0, 0, -0.026)
  note.rotation.z = 0.083
  const { ctx, texture } = print(480, 540)
  ctx.fillStyle = '#fff4d6'
  ctx.fillRect(0, 0, 480, 540)
  ctx.fillStyle = '#482823'
  ctx.textAlign = 'center'
  ctx.font = 'bold italic 72px Georgia'
  ctx.fillText('Call me', 240, 111)
  ctx.font = '55px Menlo,monospace'
  ctx.fillText('EXT.', 240, 226)
  ctx.fillStyle = '#c4140d'
  ctx.font = '900 166px ' + heavy
  ctx.fillText('419', 240, 392)
  ctx.font = 'italic 47px Georgia'
  ctx.fillText('— T.', 240, 479)
  decal(note, texture, 0, 0, 0.002, 0.54, 0.68)
  block(note, paint(0xfff4d6), 0, 0, -0.002, 0.54, 0.68, 0.005)
  const fold = group(base)
  const linen = paint(0xc0140c, 0.008)
  for (let i = 0; i < 3; i++) block(fold, linen, 0.009 * i, 0, 0.016 * i, 1.216, 0.87, 0.024, 0.011)
  const needle = print(768, 544)
  const c = needle.ctx
  c.fillStyle = '#c51b13'
  c.fillRect(0, 0, 768, 544)
  c.fillStyle = '#6f0f0e40'
  for (let x = 0; x < 768; x += 5) {
    c.fillRect(x, 0, 1, 544)
    c.fillRect(0, x, 768, 1)
  }
  c.strokeStyle = '#ffb093'
  c.lineWidth = 2
  c.setLineDash([7, 4])
  for (const n of [18, 25]) c.strokeRect(n, n, 768 - n * 2, 544 - n * 2)
  c.fillStyle = '#fff0d4'
  c.textAlign = 'center'
  c.font = '900 92px ' + heavy
  c.fillText('TABLE FOR', 384, 231)
  c.fillText('THREE', 384, 320)
  c.font = 'bold 43px Georgia'
  c.fillText('TAO HAI', 384, 423)
  decal(fold, needle.texture, 0.018, 0, 0.047, 1.204, 0.858)
  return { shadow, note, fold }
}
