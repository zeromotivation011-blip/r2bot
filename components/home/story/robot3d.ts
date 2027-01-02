// The front page robot, built from simple shapes in code, so there is no model
// file to download. Loaded only on the front page, after the words are on
// screen (see RobotStory.tsx). Keep three.js out of every shared import.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

type V3 = [number, number, number]
export interface RobotStage {
  /** 0 meet, 1 sees, 2 thinks, 3 moves, 4 together. Fractions sit between two. */
  chapter: (c: number) => void
  /** Where the ball or the pointer is, -1 to 1 on both axes. */
  point: (x: number, y: number) => void
  wheels: (left: number, right: number) => void
  running: (on: boolean) => void
  /** Only for making the still pictures: a fixed camera. */
  camera: (from: V3, at: V3, fov: number) => void
  dispose: () => void
}
// Camera position and what it looks at, for each chapter.
const SHOTS: { from: V3; at: V3 }[] = [
  { from: [1.5, 1.9, 7.2], at: [0, 1.42, 0] },
  { from: [-1.7, 2.4, 7.2], at: [0.1, 1.72, 0.5] },
  { from: [2.5, 2.2, 6.9], at: [0, 1.42, 0.2] },
  { from: [2.7, 3.7, 7.1], at: [0, 1.12, 0] },
  { from: [0, 1.7, 7.6], at: [0, 1.4, 0] },
]
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const near = (c: number, k: number) => Math.max(0, 1 - Math.abs(c - k) * 1.35)
const ease = (t: number) => t * t * (3 - 2 * t)

export function createRobot(canvas: HTMLCanvasElement, still: boolean, onReady: () => void): RobotStage {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' })
  gl.toneMapping = THREE.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.02
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  const scene = new THREE.Scene()
  const pm = new THREE.PMREMGenerator(gl)
  const env = pm.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = env.texture
  scene.environmentIntensity = 0.62
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60)
  const sun = new THREE.DirectionalLight(0xffffff, 2.4)
  sun.position.set(-3.5, 6.5, 5)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.radius = 7
  sun.shadow.bias = -0.0004
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 5, bottom: -3 })
  const rim = new THREE.DirectionalLight(0x9be8ff, 1.5)
  rim.position.set(4, 3, -4)
  scene.add(sun, rim)

  const mat = (color: number, o: Partial<THREE.MeshPhysicalMaterialParameters> = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.22, ...o })
  const white = mat(0xf6f7f8, { roughness: 0.42, clearcoat: 0.45 }), orange = mat(0xee4a08, { roughness: 0.4 }), dark = mat(0x0a1428, { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04 })
  const steel = mat(0x8694aa, { metalness: 0.75, roughness: 0.3 }), rubber = mat(0x1a2233, { roughness: 0.82, clearcoat: 0 })
  const silver = mat(0xcfd6dd, { metalness: 0.85, roughness: 0.25 }), cell = mat(0xe9ecef, { roughness: 0.5 }), board = mat(0x0e1a22, { roughness: 0.45, clearcoat: 0.6 }), gold = mat(0xe3ad38, { metalness: 0.9, roughness: 0.28 })
  const glow = new THREE.MeshBasicMaterial({ color: 0xc9f6ff, toneMapped: false })
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, p: V3 = [0, 0, 0], parent?: THREE.Object3D) => { const o = new THREE.Mesh(g, m); o.position.set(...p); o.castShadow = o.receiveShadow = true; parent?.add(o); return o }
  const box = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 6, r)
  const cyl = (r: number, h: number, r2 = r) => new THREE.CylinderGeometry(r, r2, h, 40)
  const cap = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 10, 28)

  const bot = new THREE.Group()
  scene.add(bot)

  // Wheels: a tyre, a hub and five spokes, so turning is easy to see.
  const wheel = (x: number) => {
    const w = new THREE.Group(); w.position.set(x, 0.46, 0.05)
    const s = new THREE.Group(); s.rotation.z = Math.PI / 2; w.add(s)
    mesh(new THREE.TorusGeometry(0.34, 0.125, 18, 48), rubber, [0, 0, 0], s).rotation.x = Math.PI / 2
    mesh(cyl(0.26, 0.2), orange, [0, 0, 0], s); mesh(cyl(0.1, 0.27), steel, [0, 0, 0], s)
    for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; mesh(cyl(0.032, 0.225), white, [Math.cos(a) * 0.18, 0, Math.sin(a) * 0.18], s) }
    bot.add(w); return s
  }
  const wl = wheel(-0.86), wr = wheel(0.86)
  mesh(cyl(0.07, 1.6), steel, [0, 0.46, 0.05], bot).rotation.z = Math.PI / 2
  mesh(new THREE.SphereGeometry(0.15, 24, 18), rubber, [0, 0.16, -0.48], bot)

  // Body: a back half that stays, and a front that lifts away to show the inside.
  const body = new THREE.Group(); body.position.y = 1.02; bot.add(body)
  mesh(box(1.42, 1.02, 0.66, 0.24), white, [0, 0, -0.2], body)
  mesh(box(1.18, 0.8, 0.1, 0.05), dark, [0, 0, 0.14], body)
  const inside = new THREE.Group(); inside.position.z = 0.2; body.add(inside)
  mesh(box(0.66, 0.6, 0.04, 0.02), board, [-0.2, 0.02, 0], inside)
  const chip = mesh(box(0.3, 0.3, 0.08, 0.03), silver, [-0.2, 0.05, 0.05], inside)
  const core = new THREE.MeshBasicMaterial({ color: 0xff7a33, toneMapped: false })
  mesh(box(0.13, 0.13, 0.03, 0.015), core, [-0.2, 0.05, 0.1], inside).castShadow = false
  // Copper lines on the board.
  for (let i = 0; i < 7; i++) { const s = i < 4 ? 1 : -1, k = i < 4 ? i : i - 4; mesh(box(0.008, 0.11 + k * 0.03, 0.006, 0.002), gold, [-0.29 + k * 0.06, 0.05 + s * (0.2 + k * 0.006), 0.024], inside) }
  const lamp = new THREE.PointLight(0xff8a4a, 0, 3.2, 1.6); lamp.position.set(-0.1, 0.1, 0.75); inside.add(lamp)
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) mesh(box(0.05, 0.018, 0.02, 0.006), gold, [-0.2 + s * 0.185, -0.07 + i * 0.047, 0.035], inside)
  for (let i = 0; i < 4; i++) mesh(cyl(0.03, 0.09), i % 2 ? orange : steel, [-0.42 + i * 0.14, -0.2, 0.05], inside).rotation.x = Math.PI / 2
  mesh(box(0.24, 0.62, 0.17, 0.05), cell, [0.36, 0.01, 0.06], inside); mesh(box(0.245, 0.1, 0.175, 0.03), orange, [0.36, 0.2, 0.06], inside)
  const wire = (c: THREE.Material, pts: V3[]) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 28, 0.017, 8), c, [0, 0, 0], inside)
  wire(orange, [[0.3, 0.3, 0.08], [0.15, 0.4, 0.16], [-0.05, 0.34, 0.1], [-0.12, 0.2, 0.05]])
  wire(silver, [[0.3, -0.26, 0.08], [0.16, -0.36, 0.15], [0, -0.3, 0.1], [-0.1, -0.18, 0.05]])
  const shell = new THREE.Group(); body.add(shell)
  mesh(box(1.46, 1.06, 0.46, 0.23), white, [0, 0, 0.32], shell)
  mesh(box(0.72, 0.4, 0.06, 0.06), dark, [0, 0.12, 0.54], shell)
  const bars = [0, 1, 2, 3, 4].map((i) => mesh(box(0.07, 0.2, 0.03, 0.015), glow, [-0.22 + i * 0.11, 0.12, 0.575], shell))
  mesh(cyl(0.055, 0.05), orange, [-0.3, -0.24, 0.55], shell).rotation.x = Math.PI / 2
  mesh(cyl(0.055, 0.05), steel, [-0.13, -0.24, 0.55], shell).rotation.x = Math.PI / 2
  mesh(box(0.34, 0.05, 0.03, 0.015), steel, [0.2, -0.24, 0.55], shell)

  // Neck and head.
  const neck = new THREE.Group(); neck.position.y = 1.54; bot.add(neck)
  for (let i = 0; i < 3; i++) mesh(new THREE.TorusGeometry(0.17, 0.045, 12, 36), i === 1 ? orange : steel, [0, 0.02 + i * 0.07, 0], neck).rotation.x = Math.PI / 2
  const head = new THREE.Group(); head.position.y = 2.16; bot.add(head)
  mesh(box(1.5, 1, 1.06, 0.36), white, [0, 0, 0], head)
  mesh(box(1.18, 0.66, 0.2, 0.1), dark, [0, 0.01, 0.48], head)
  const eyes = [-0.27, 0.27].map((x) => { const e = mesh(cap(0.085, 0.1), glow, [x, 0.03, 0.585], head); e.scale.z = 0.25; e.castShadow = false; return e })
  const smile = mesh(new THREE.TorusGeometry(0.11, 0.02, 10, 24, Math.PI), glow, [0, -0.13, 0.585], head); smile.rotation.z = Math.PI; smile.castShadow = false
  for (const s of [-1, 1]) { mesh(cyl(0.2, 0.14), orange, [s * 0.79, 0, 0], head).rotation.z = Math.PI / 2; mesh(cyl(0.11, 0.18), steel, [s * 0.8, 0, 0], head).rotation.z = Math.PI / 2 }
  mesh(cyl(0.025, 0.34), steel, [0, 0.64, 0], head)
  const tip = mesh(new THREE.SphereGeometry(0.1, 28, 20), orange, [0, 0.86, 0], head)

  // Arms, with an elbow and a two finger hand.
  const arm = (s: 1 | -1) => {
    const a = new THREE.Group(); a.position.set(s * 0.84, 1.28, 0); bot.add(a)
    mesh(new THREE.SphereGeometry(0.17, 28, 20), steel, [0, 0, 0], a)
    mesh(cap(0.1, 0.3), white, [0, -0.27, 0], a)
    const f = new THREE.Group(); f.position.y = -0.5; a.add(f)
    mesh(new THREE.SphereGeometry(0.13, 24, 18), steel, [0, 0, 0], f); mesh(cap(0.105, 0.26), orange, [0, -0.25, 0], f); mesh(cyl(0.09, 0.07), dark, [0, -0.46, 0], f)
    const fingers = [-1, 1].map((k) => { const g = new THREE.Group(); g.position.set(k * 0.05, -0.5, 0); f.add(g); mesh(box(0.055, 0.2, 0.1, 0.025), steel, [k * 0.045, -0.08, 0], g).rotation.z = k * 0.35; mesh(box(0.05, 0.13, 0.1, 0.022), steel, [k * 0.055, -0.2, 0], g).rotation.z = -k * 0.35; return g })
    return { a, f, fingers, s }
  }
  const armL = arm(-1), armR = arm(1)

  // The ball it watches, and what the camera covers.
  const ball = mesh(new THREE.SphereGeometry(0.25, 40, 30), orange)
  const beam = new THREE.Mesh(new THREE.ConeGeometry(0.34, 1, 40, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }))
  scene.add(ball, beam)

  // Floor: a soft shadow, and dots that slide past when the robot drives.
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.26 }))
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground)
  const draw = (size: number, f: (c: CanvasRenderingContext2D) => void) => { const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'); if (x) f(x); return new THREE.CanvasTexture(c) }
  const dots = draw(64, (c) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(32, 32, 7, 0, 7); c.fill() })
  dots.wrapS = dots.wrapT = THREE.RepeatWrapping; dots.repeat.set(16, 16); dots.anisotropy = 4
  const fade = draw(256, (c) => { const g = c.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 256, 256) })
  const floorMat = new THREE.MeshBasicMaterial({ map: dots, alphaMap: fade, transparent: true, opacity: 0, depthWrite: false })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), floorMat); floor.rotation.x = -Math.PI / 2; floor.position.y = 0.004; scene.add(floor)

  let want = 0, c = 0, px = 0.25, py = 0.1, x = 0.25, y = 0.1, wantL = 0, wantR = 0, vl = 0, vr = 0, yaw = 0, sx = 0, sz = 0
  let fixed: { from: V3; at: V3; fov: number } | null = null
  let on = false, frame = 0, last = 0, time = 0, ready = false, w = 0, h = 0
  const from = new THREE.Vector3(), at = new THREE.Vector3(), eye = new THREE.Vector3(), dir = new THREE.Vector3(), up = new THREE.Vector3(0, -1, 0)

  const size = () => {
    const b = canvas.parentElement?.getBoundingClientRect()
    if (!b || !b.width) return
    w = b.width; h = b.height
    gl.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2)); gl.setSize(w, h, false); cam.aspect = w / h
    // Wide screens keep the robot on the right, phones give it the whole box above the words.
    if (w >= 900) { cam.fov = 31.5; cam.setViewOffset(w, h, -w * 0.2, -h * 0.05, w, h) } else { cam.fov = 33 / Math.min(1, (w / h) * 0.94); cam.setViewOffset(w, h, 0, -h * 0.045, w, h) }
    cam.updateProjectionMatrix()
  }
  const draw1 = (dt: number) => {
    time += dt
    const k = still ? 1 : 1 - Math.exp(-dt * 6)
    c = mix(c, want, k); x = mix(x, px, still ? 1 : 1 - Math.exp(-dt * 9)); y = mix(y, py, still ? 1 : 1 - Math.exp(-dt * 9))
    const i = Math.min(3, Math.floor(c)), t = ease(c - i), a = SHOTS[i], b = SHOTS[i + 1]
    from.set(mix(a.from[0], b.from[0], t), mix(a.from[1], b.from[1], t), mix(a.from[2], b.from[2], t)); at.set(mix(a.at[0], b.at[0], t), mix(a.at[1], b.at[1], t), mix(a.at[2], b.at[2], t))
    if (fixed) { from.set(...fixed.from); at.set(...fixed.at); cam.fov = fixed.fov; cam.clearViewOffset(); cam.updateProjectionMatrix() }
    cam.position.copy(from); cam.lookAt(at)
    const see = near(c, 1), think = near(c, 2), move = near(c, 3), hi = Math.max(near(c, 0), near(c, 4)), live = still ? 0 : 1

    // Drive. Each wheel has its own speed; the difference turns the robot.
    vl = mix(vl, wantL * move, k); vr = mix(vr, wantR * move, k)
    wl.rotation.y -= vl * dt * 5; wr.rotation.y -= vr * dt * 5
    yaw += (vr - vl) * dt * 1.15
    if (move < 0.05) yaw = mix(Math.atan2(Math.sin(yaw), Math.cos(yaw)), 0, k)
    const v = ((vl + vr) / 2) * dt * 1.15
    sx += Math.sin(yaw) * v; sz += Math.cos(yaw) * v
    dots.offset.set((sx * 16) / 9, (-sz * 16) / 9); floorMat.opacity = move * 0.55

    const breath = Math.sin(time * 1.7) * live
    bot.rotation.y = yaw + think * 0.12
    bot.position.y = 0
    body.position.y = 1.02 + breath * 0.008 * (1 - move)
    shell.position.set(-think * 0.72, -think * 0.14, think * 0.95); shell.rotation.y = -think * 0.95
    inside.position.z = 0.2 + think * 0.24; inside.scale.setScalar(1 + think * 0.16)
    lamp.intensity = think * 5; scene.environmentIntensity = 0.62 - think * 0.26; sun.intensity = 2.4 - think * 1.1; rim.intensity = 1.5 + think * 2.2
    chip.scale.setScalar(1 + think * 0.08 * Math.sin(time * 6) * live)
    neck.scale.y = 1 + think * 0.5
    head.position.y = 2.16 + breath * 0.014 + think * 0.16
    const wake = 1 - move * 0.55
    head.rotation.y = mix(head.rotation.y, x * (0.5 + see * 0.1) * wake, k); head.rotation.x = mix(head.rotation.x, (-y * 0.26 + think * 0.06) * wake, k); head.rotation.z = Math.sin(time * 0.9) * 0.02 * live + hi * x * -0.04
    const blink = live && time % 4.2 > 4.05 ? 0.12 : 1
    eyes.forEach((e, n) => { e.scale.y = blink * (1 + see * 0.12); e.position.x = (n ? 0.27 : -0.27) + x * 0.07; e.position.y = 0.03 + y * 0.05 })
    tip.scale.setScalar(1 + Math.max(0, Math.sin(time * 3)) * 0.14 * live)
    bars.forEach((m, n) => { m.scale.y = 0.45 + Math.abs(Math.sin(time * 2.6 + n * 1.1)) * 1.05 * (live || 0.6) })

    const wave = Math.sin(time * 7) * 0.32 * (Math.sin(time * 0.8) > -0.2 ? 1 : 0.1) * live
    armR.a.rotation.z = mix(0.2, 2.35, hi); armR.a.rotation.x = -hi * 0.15 - see * 0.25; armR.f.rotation.z = hi * (0.35 + wave); armR.f.rotation.x = -see * 0.9 - move * 0.7
    armL.a.rotation.z = -0.2 - think * 0.15; armL.f.rotation.x = -0.35 - see * 0.55 - move * 0.35
    for (const m of [armL, armR]) m.fingers.forEach((g, n) => { g.rotation.z = (n ? 1 : -1) * (0.12 + Math.abs(Math.sin(time * 1.6)) * 0.16 * live) })

    ball.visible = beam.visible = see > 0.02
    if (ball.visible) {
      ball.position.set(x * (w >= 900 ? 1.15 : 0.9) + 0.05, 1.98 + y * 0.6 + Math.sin(time * 2) * 0.03 * live, 1.75); ball.scale.setScalar(Math.max(0.01, ease(see))); ball.rotation.y = time
      head.getWorldPosition(eye); eye.z += 0.55; dir.subVectors(ball.position, eye); const len = dir.length()
      beam.position.copy(eye).addScaledVector(dir, 0.5); beam.scale.set(1, len, 1); beam.quaternion.setFromUnitVectors(up, dir.normalize())
      ;(beam.material as THREE.MeshBasicMaterial).opacity = see * 0.26
    }
    gl.render(scene, cam)
    if (!ready) { ready = true; onReady() }
  }
  const loop = (now: number) => { frame = 0; const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); last = now; draw1(dt); if (on && !still) frame = requestAnimationFrame(loop) }
  const kick = () => { if (on && !frame) { last = performance.now(); frame = requestAnimationFrame(loop) } }
  const watch = new ResizeObserver(() => { size(); kick() })
  if (canvas.parentElement) watch.observe(canvas.parentElement)
  size()
  return {
    chapter: (v) => { want = Math.max(0, Math.min(4, v)); if (still) kick() },
    point: (a, b) => { px = Math.max(-1, Math.min(1, a)); py = Math.max(-1, Math.min(1, b)); if (still) kick() },
    wheels: (l, r) => { wantL = l; wantR = r; if (still) kick() },
    camera: (f, a, fov) => { fixed = { from: f, at: a, fov } },
    running: (v) => { on = v; if (v) kick(); else { cancelAnimationFrame(frame); frame = 0 } },
    dispose: () => {
      on = false; cancelAnimationFrame(frame); watch.disconnect(); env.dispose(); pm.dispose()
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); for (const m of [o.material].flat()) (m as THREE.Material).dispose() } })
      dots.dispose(); fade.dispose(); gl.dispose()
    },
  }
}
