import * as THREE from 'three'
import { gsap } from '../lib/motion'
import { foot, Glasses, type StyleId } from './glasses'
import { backdropFragment, backdropVertex, lensFragment, lensVertex } from './shaders'
import { LENGTH } from './moments'
import type { LensId } from '../data/lenses'
import { asset } from '../lib/asset'


const PHOTOS = ['front', 'inside', 'slit-lamp', 'reading']
/** Point of interest in each photo: wide screens, then tall screens. */
const FOCUS: [number, number][][] = [
  [[0.44, 0.5], [0.52, 0.46]],
  [[0.42, 0.5], [0.5, 0.5]],
  [[0.5, 0.5], [0.66, 0.5]],
  [[0.3, 0.45], [0.46, 0.5]],
]
export const SHELF: { style: StyleId; color: string; shape: string; label: string; metal?: boolean }[] = [
  { style: 'round', color: '#22262e', shape: 'round', label: 'Round' },
  { style: 'cat-eye', color: '#101114', shape: 'cat-eye', label: 'Cat-eye' },
  { style: 'aviator', color: '#f2b23c', shape: 'aviator', label: 'Aviator', metal: true },
  { style: 'rectangle', color: '#2d62b8', shape: 'rectangle', label: 'Rectangle' },
  { style: 'oval', color: '#8a4a28', shape: 'oval', label: 'Oval' },
]
/** Label of the shelf place the travelling pair takes. */
export const HERO_SLOT = 'Square'

const KIND: Record<LensId, Partial<Record<string, number>>> = {
  'anti-reflective': { uCoat: 1 },
  'blue-cut': { uBlueCut: 1 },
  photochromic: { uDark: 1 },
  bifocal: { uBifocal: 1 },
  progressive: { uProgressive: 1 },
  trifocal: { uTrifocal: 1 },
}
const KINDS = ['uCoat', 'uBlueCut', 'uDark', 'uBifocal', 'uProgressive', 'uTrifocal']

export class GlassesStage {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(35, 1, 0.01, 60)
  private glasses: Glasses
  private rig = new THREE.Group()
  private shelf = new THREE.Group()
  private box = new THREE.Group()
  private lid = new THREE.Group()
  private slots: THREE.Vector3[] = []
  private shelfGlasses: Glasses[] = []
  private textures: THREE.Texture[] = []
  private trash: { dispose(): void }[] = []
  private labels: HTMLElement[] = []
  private portrait = false
  private w = 1
  private h = 1
  private dirty = true
  private pointer = { x: 0, y: 0, tx: 0, ty: 0, drag: 0 }
  private swap = { spin: 0 }
  private shared: Record<string, THREE.IUniform>
  private kinds: Record<string, THREE.IUniform>
  timeline: gsap.core.Timeline | null = null

  /** Everything the scroll timeline moves. */
  s = {
    x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, scale: 1, explode: 0, fold: 0, shown: 1,
    photo: 0, blur: 1, zoom: 1.06, scrim: 1, studio: 0, window: 1, through: 0,
    shelfY: -6, boxY: -5, lid: 0, night: 0,
  }

  constructor(private canvas: HTMLCanvasElement, onReady: () => void) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.05
    this.camera.position.z = 6

    const blank = new THREE.DataTexture(new Uint8Array([10, 69, 150, 255]), 1, 1)
    blank.needsUpdate = true
    this.trash.push(blank)
    this.shared = {
      tA: { value: blank }, tB: { value: blank }, uMix: { value: 0 }, uBlur: { value: 1 }, uAspect: { value: 1 },
      uBand: { value: 1 }, uZoomA: { value: 1 }, uZoomB: { value: 1 }, uScrim: { value: 1 },
      uFocusA: { value: new THREE.Vector2() }, uFocusB: { value: new THREE.Vector2() },
      uBlue: { value: new THREE.Vector3(10 / 255, 69 / 255, 150 / 255) },
      uStudio: { value: 0 }, uInner: { value: new THREE.Vector3() }, uOuter: { value: new THREE.Vector3() },
      uLight: { value: new THREE.Vector2(0.62, 0.55) },
      uRes: { value: new THREE.Vector2() }, uWindow: { value: 1 }, uBend: { value: 1 },
    }
    this.kinds = Object.fromEntries(KINDS.map(k => [k, { value: 0 }]))

    const back = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.ShaderMaterial({ uniforms: this.shared, vertexShader: backdropVertex, fragmentShader: backdropFragment, depthWrite: false }),
    )
    back.frustumCulled = false
    back.renderOrder = -1
    this.scene.add(back)
    this.light()

    const metal = new THREE.MeshStandardMaterial({ color: '#d9dde3', metalness: 1, roughness: 0.25 })
    const red = new THREE.MeshPhysicalMaterial({ color: '#d4120d', roughness: 0.24, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.05 })
    this.glasses = new Glasses({ style: 'square', frame: red, metal, lens: side => this.lensMaterial(side, true) })
    this.rig.add(this.glasses.group)
    this.scene.add(this.rig)
    this.buildShelf(metal)
    this.buildCase()

    this.resize()
    this.load(onReady)
    gsap.ticker.add(this.tick)
  }

  private lensMaterial(side: 1 | -1, main: boolean) {
    const still = Object.fromEntries(KINDS.map(k => [k, { value: 0 }]))
    const m = new THREE.ShaderMaterial({
      uniforms: { ...this.shared, ...(main ? this.kinds : still), ...(main ? {} : { uWindow: { value: 0 } }), uSide: { value: side }, uOpacity: { value: 1 } },
      vertexShader: lensVertex, fragmentShader: lensFragment, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    })
    this.trash.push(m)
    return m
  }

  private light() {
    const env = new THREE.Scene()
    env.background = new THREE.Color('#6f8fb5')
    const card = (w: number, h: number, x: number, y: number, z: number, power: number, color = '#ffffff') => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }))
      m.position.set(x, y, z)
      m.lookAt(0, 0, 0)
      env.add(m)
    }
    card(6, 1.6, 0, 6, 2.5, 9)
    card(1.2, 6, -6, 1, 3, 5)
    card(1.2, 6, 6, 1.5, 2, 4)
    card(8, 3, 0, -6, 2, 0.5, '#0a4596')
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    const target = pmrem.fromScene(env, 0.03)
    this.scene.environment = target.texture
    this.trash.push(target, pmrem)
    const key = new THREE.DirectionalLight('#ffffff', 1.6)
    key.position.set(2, 5, 5)
    this.scene.add(key)
  }

  private shadowTexture() {
    const c = document.createElement('canvas')
    c.width = 256; c.height = 64
    const g = c.getContext('2d')!
    g.scale(1, 0.25)
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128)
    r.addColorStop(0, 'rgba(6,32,78,.55)'); r.addColorStop(0.5, 'rgba(6,32,78,.2)'); r.addColorStop(1, 'rgba(6,32,78,0)')
    g.fillStyle = r
    g.fillRect(0, 0, 256, 256)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    this.trash.push(t)
    return t
  }

  private boards: THREE.Group[] = []
  private buildShelf(metal: THREE.Material) {
    const white = new THREE.MeshStandardMaterial({ color: '#f3f9ff', roughness: 0.5 })
    const strip = new THREE.MeshBasicMaterial({ color: '#1f8df0', toneMapped: false })
    for (let i = 0; i < 3; i++) {
      const board = new THREE.Group()
      const top = new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, 1.1), white)
      const edge = new THREE.Mesh(new THREE.BoxGeometry(14, 0.06, 0.02), strip)
      edge.position.z = 0.56
      board.add(top, edge)
      this.boards.push(board)
      this.shelf.add(board)
    }
    const shadow = new THREE.MeshBasicMaterial({ map: this.shadowTexture(), transparent: true, depthWrite: false })
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.42), shadow)
      m.rotation.x = -Math.PI / 2
      m.name = `shadow${i}`
      this.shelf.add(m)
    }
    for (const it of SHELF) {
      const frame = it.metal
        ? new THREE.MeshStandardMaterial({ color: it.color, metalness: 0.45, roughness: 0.22 })
        : new THREE.MeshPhysicalMaterial({ color: it.color, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 })
      const g = new Glasses({ style: it.style, frame, metal, lens: side => this.lensMaterial(side, false) })
      g.pose(0, 0)
      this.shelfGlasses.push(g)
      this.shelf.add(g.group)
    }
    this.scene.add(this.shelf)
  }

  private buildCase() {
    const outer = new THREE.MeshPhysicalMaterial({ color: '#0b2a5e', roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4 })
    const inner = new THREE.MeshStandardMaterial({ color: '#eaf4fe', roughness: 0.95 })
    const W = 3.1, D = 1.5, H = 0.42, R = 0.42
    const outline = (w: number, d: number, r: number) => {
      const s = new THREE.Shape(), x = w / 2, y = d / 2
      s.moveTo(-x + r, -y).lineTo(x - r, -y).quadraticCurveTo(x, -y, x, -y + r).lineTo(x, y - r).quadraticCurveTo(x, y, x - r, y)
        .lineTo(-x + r, y).quadraticCurveTo(-x, y, -x, y - r).lineTo(-x, -y + r).quadraticCurveTo(-x, -y, -x + r, -y)
      return s
    }
    const half = () => {
      const g = new THREE.Group()
      const wall = outline(W, D, R)
      wall.holes.push(new THREE.Path(outline(W - 0.16, D - 0.16, R - 0.07).getPoints(24)))
      const ring = new THREE.Mesh(new THREE.ExtrudeGeometry(wall, { depth: H, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 24 }), outer)
      const floor = new THREE.Mesh(new THREE.ExtrudeGeometry(outline(W, D, R), { depth: 0.04, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4, curveSegments: 24 }), outer)
      floor.position.z = -0.02
      const liner = new THREE.Mesh(new THREE.ShapeGeometry(outline(W - 0.14, D - 0.14, R - 0.06), 24), inner)
      liner.position.z = 0.056
      const lining = outline(W - 0.13, D - 0.13, R - 0.06)
      lining.holes.push(new THREE.Path(outline(W - 0.2, D - 0.2, R - 0.09).getPoints(24)))
      const side = new THREE.Mesh(new THREE.ExtrudeGeometry(lining, { depth: H - 0.04, bevelEnabled: false, curveSegments: 24 }), inner)
      g.add(ring, floor, liner, side)
      return g
    }
    const base = half()
    base.rotation.x = -Math.PI / 2
    const top = half()
    top.rotation.x = Math.PI / 2
    top.position.set(0, H, D / 2)
    const logo = new THREE.TextureLoader().load(asset('images/eye.webp'), () => (this.dirty = true))
    logo.colorSpace = THREE.SRGBColorSpace
    this.trash.push(logo)
    const eye = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.49), new THREE.MeshBasicMaterial({ map: logo, transparent: true, toneMapped: false }))
    eye.rotation.x = Math.PI / 2
    eye.position.set(0, H - 0.075, D / 2)
    this.lid.add(top, eye)
    this.lid.position.set(0, H + 0.05, -D / 2)
    this.box.add(base, this.lid)
    this.scene.add(this.box)
  }

  private load(onReady: () => void) {
    const loader = new THREE.TextureLoader()
    const get = (i: number) =>
      loader.loadAsync(asset(`images/shop/${PHOTOS[i]}.webp`)).then(t => {
        t.generateMipmaps = true
        t.minFilter = THREE.LinearMipmapLinearFilter
        t.anisotropy = 4
        this.textures[i] = t
        this.renderer.initTexture(t)
        this.dirty = true
      })
    get(0).then(() => { onReady(); return Promise.all([1, 2, 3].map(get)) }).catch(() => onReady())
  }

  touch() { this.dirty = true }

  setLabels(els: HTMLElement[]) { this.labels = els; this.dirty = true }

  setStyle(id: StyleId, instant = false) {
    gsap.killTweensOf(this.swap)
    if (instant) { this.glasses.build(id); this.dirty = true; return }
    let done = false
    this.swap.spin = 0
    gsap.to(this.swap, {
      spin: Math.PI * 2, duration: 0.9, ease: 'power2.inOut',
      onUpdate: () => {
        if (!done && this.swap.spin > Math.PI / 2) { done = true; this.glasses.build(id) }
        this.dirty = true
      },
      onComplete: () => { this.swap.spin = 0 },
    })
  }

  setLens(id: LensId, instant = false) {
    for (const k of KINDS)
      gsap.to(this.kinds[k], { value: KIND[id][k] ?? 0, duration: instant ? 0 : k === 'uDark' ? 1.1 : 0.45, overwrite: true, onUpdate: () => { this.dirty = true } })
  }

  point(x: number, y: number) { this.pointer.tx = x; this.pointer.ty = y; this.dirty = true }
  drag(dx: number) { this.pointer.drag += dx * 0.009; this.dirty = true }
  release() { gsap.to(this.pointer, { drag: 0, duration: 1.4, ease: 'power3.out', onUpdate: () => { this.dirty = true } }) }

  resize() {
    const box = this.canvas.parentElement!.getBoundingClientRect()
    this.w = Math.max(1, box.width); this.h = Math.max(1, box.height)
    this.portrait = this.w / this.h < 1
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.portrait ? 1.75 : 2))
    this.renderer.setSize(this.w, this.h, false)
    this.camera.aspect = this.w / this.h
    this.camera.updateProjectionMatrix()
    this.shared.uAspect.value = this.w / this.h
    this.shared.uBand.value = this.portrait ? 0.56 : 1
    this.renderer.getDrawingBufferSize(this.shared.uRes.value)
    this.layoutShelf()
    this.dirty = true
  }

  /** Visible width of the scene at the glasses, in world units. */
  private get span() { return 2 * 6 * Math.tan((35 * Math.PI) / 360) * (this.w / this.h) }

  private layoutShelf() {
    const p = this.portrait
    const span = this.span
    const cols = p ? [-span * 0.235, span * 0.235] : [-1, 0, 1].map(c => c * Math.min(span * 0.3, 2.1))
    const rows = p ? [0.52, -0.22, -0.96] : [0.1, -1.22]
    const size = p ? span * 0.158 : Math.min(span * 0.088, 0.56)
    this.slots = rows.flatMap(y => cols.map(x => new THREE.Vector3(x, y, 0)))
    this.slotScale = size
    this.boards.forEach((b, i) => {
      b.visible = i < rows.length
      if (rows[i] !== undefined) b.position.set(0, rows[i] - 0.5 * size - 0.025, -0.12)
      b.scale.z = p ? 0.5 : 0.8
    })
    this.heroSlot = p ? 0 : 1
    let n = 0
    this.slots.forEach((slot, i) => {
      const shadow = this.shelf.getObjectByName(`shadow${i}`)!
      shadow.position.set(slot.x, slot.y - 0.5 * size + 0.005, 0.02)
      shadow.scale.set(size * 3.1, size * 2.4, 1)
      if (i === this.heroSlot) return
      const { style } = SHELF[n]
      const g = this.shelfGlasses[n++].group
      g.position.set(slot.x, slot.y + (foot(style) - 0.5) * size, 0)
      g.scale.setScalar(size)
      g.rotation.set(0.1, slot.x * -0.12 + 0.18, 0)
    })
  }
  private slotScale = 1
  private heroSlot = 1

  /** One timeline for the whole page: the same pair of glasses is in every part. */
  buildTimeline(): gsap.core.Timeline {
    this.timeline?.kill()
    const p = this.portrait
    const s = this.s
    const span = this.span
    const lensX = this.glasses.lensX
    const heroScale = p ? span * 0.345 : Math.min(span * 0.18, 1.12)
    const wideX = Math.min(span * 0.2, 1.36)
    Object.assign(s, {
      x: p ? 0 : wideX, y: p ? 0.78 : -0.08, z: 0, rx: 0.1, ry: p ? -0.26 : -0.34, rz: p ? -0.05 : -0.04, scale: heroScale,
      explode: 0, fold: 0, shown: 1, photo: 0, blur: 1, zoom: 1.04, scrim: 1, studio: 0, window: 1, through: 0,
      shelfY: -6, boxY: -5, lid: 0, night: 0,
    })
    const slot = this.slots[this.heroSlot]
    const studio = p
      ? { x: -span * 0.05, y: 0.76, scale: span * 0.27, rx: 0.2, ry: -0.62, rz: 0 }
      : { x: wideX * 0.86, y: 0.04, scale: heroScale * 0.88, rx: 0.2, ry: -0.66, rz: 0 }
    const boxPos = this.boxPlace()

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
    // Look through the right lens and into the picture of the shop.
    tl.to(s, { rx: 0, ry: 0, rz: 0, duration: 7, ease: 'power1.inOut' }, 1)
      .to(s, { x: -lensX * heroScale, y: 0, duration: 8.5, ease: 'power2.inOut' }, 1.5)
      .to(s, { z: 5.72, duration: 10, ease: 'power2.in' }, 1.5)
      .to(s, { through: 1, duration: 4, ease: 'power1.inOut' }, 7.5)
      .set(s, { blur: 0, shown: 0 }, 11.5)
      .to(s, { zoom: 1.16, duration: 8 }, 11.5)
    // Walk in: each photo is pushed towards the visitor, loses focus, and the next one becomes sharp.
    ;[20, 30, 40].forEach((at, i) => {
      tl.to(s, { zoom: i === 0 ? 2.3 : 1.5, duration: 2.6, ease: 'power2.in' }, at)
        .to(s, { blur: 0.9, duration: 2.2, ease: 'power1.in' }, at + 0.4)
        .to(s, { photo: i + 1, duration: 1.6 }, at + 1.7)
        .to(s, { blur: 0, duration: 2, ease: 'power2.out' }, at + 2.8)
        .set(s, { zoom: 1.0 }, at + 3.3)
        .to(s, { zoom: 1.1, duration: 6 }, at + 3.31)
    })
    // The glasses come back from the visitor's own eyes, the photo still in the lens.
    tl.set(s, { shown: 1, studio: 1, z: 5.72, x: -lensX * studio.scale, y: 0, scale: studio.scale }, 49.6)
      .to(s, { z: 0, duration: 8.5, ease: 'power3.out' }, 49.7)
      .to(s, { x: studio.x, y: studio.y, duration: 6.5, ease: 'power2.inOut' }, 50.6)
      .to(s, { rx: studio.rx, ry: studio.ry, duration: 7, ease: 'power2.inOut' }, 51.5)
      .to(s, { through: 0, duration: 3 }, 50)
      .to(s, { window: 0, duration: 3.4 }, 54)
      .to(s, { explode: 1, duration: 4.5, ease: 'power2.inOut' }, 56.5)
      .to(s, { ry: studio.ry - 0.16, duration: 9 }, 60)
      .to(s, { explode: 0, duration: 4, ease: 'power2.inOut' }, 69.5)
    // Onto the shelf, between other frames.
    tl.to(s, { shelfY: 0, duration: 5.5, ease: 'power2.out' }, 73)
      .to(s, { x: slot.x, y: slot.y, scale: this.slotScale, rx: 0.1, ry: 0.18, duration: 5.5, ease: 'power2.inOut' }, 72.5)
    // Folded and put in its case.
    tl.to(s, { shelfY: 5.4, duration: 5, ease: 'power2.in' }, 86)
      .to(s, { night: 1, duration: 5 }, 87)
      .to(s, { boxY: 0, duration: 5, ease: 'power2.out' }, 88.5)
      .to(s, { x: boxPos.x, y: boxPos.y + boxPos.scale * 2.0, z: 0.3, scale: boxPos.scale * 0.94, ry: 0, rx: -0.15, duration: 5, ease: 'power2.inOut' }, 86.5)
      .to(s, { fold: 1, duration: 3, ease: 'power1.inOut' }, 90)
      .to(s, { y: boxPos.y + boxPos.scale * 0.5, z: boxPos.scale * 0.08, rx: -0.42, duration: 4, ease: 'power2.inOut' }, 93)
      .to(s, { x: boxPos.x, duration: 0.01 }, LENGTH - 0.01)
    this.timeline = tl
    return tl
  }

  private boxPlace() {
    const span = this.span
    return this.portrait
      ? { x: 0, y: 0.22, scale: Math.min(span * 0.27, 0.56) }
      : { x: Math.min(span * 0.2, 1.4), y: -0.72, scale: Math.min(span * 0.13, 0.86) }
  }

  private tick = () => {
    const pt = this.pointer
    const dx = pt.tx - pt.x, dy = pt.ty - pt.y
    if (Math.abs(dx) + Math.abs(dy) > 0.002) { pt.x += dx * 0.09; pt.y += dy * 0.09; this.dirty = true }
    if (!this.dirty) return
    this.dirty = false
    this.render()
  }

  private render() {
    const { s, shared: u, pointer: pt } = this
    const tall = this.portrait ? 1 : 0
    const a = Math.min(3, Math.floor(s.photo)), b = Math.min(3, a + 1)
    u.tA.value = this.textures[a] ?? this.textures[0] ?? u.tA.value
    u.tB.value = this.textures[b] ?? this.textures[0] ?? u.tB.value
    u.uMix.value = s.photo - a
    ;(u.uFocusA.value as THREE.Vector2).set(...FOCUS[a][tall])
    ;(u.uFocusB.value as THREE.Vector2).set(...FOCUS[b][tall])
    u.uZoomA.value = s.zoom
    u.uZoomB.value = 1
    if (u.uMix.value === 0) u.uZoomB.value = s.zoom
    u.uBlur.value = s.blur
    u.uScrim.value = s.scrim
    u.uStudio.value = s.studio
    u.uWindow.value = s.window
    u.uBend.value = 1 - s.through
    const mix = (o: THREE.Vector3, p: number[], q: number[]) => o.set(...(p.map((v, i) => (v + (q[i] - v) * s.night) / 255) as [number, number, number]))
    mix(u.uInner.value, [247, 251, 255], [47, 128, 220])
    mix(u.uOuter.value, [178, 211, 242], [10, 69, 150])
    ;(u.uLight.value as THREE.Vector2).set(tall ? 0.5 : 0.7 - 0.2 * Math.min(1, Math.max(0, (s.shelfY + 6) / 6)) * (1 - s.night), tall ? 0.7 : 0.52)

    const live = (1 - s.through) * (s.shelfY > -5.9 && s.shelfY < 5 ? 0.35 : 1) * (s.boxY > -4.9 ? 0.3 : 1)
    this.rig.visible = s.shown > 0.5
    this.rig.position.set(s.x, s.y, s.z)
    this.rig.scale.setScalar(s.scale)
    this.rig.rotation.set(s.rx + pt.y * 0.12 * live, s.ry + (pt.x * 0.2 + pt.drag) * live + this.swap.spin, s.rz)
    this.glasses.pose(s.explode, s.fold)

    this.shelf.visible = s.shelfY > -5.9 && s.shelfY < 5.3
    this.shelf.position.y = s.shelfY
    const box = this.boxPlace()
    this.box.visible = s.boxY > -4.9
    this.box.position.set(box.x, box.y + s.boxY, 0)
    this.box.scale.setScalar(box.scale)
    this.box.rotation.set(0.42, -0.12, 0)
    this.lid.rotation.x = -1.95

    if (this.shelf.visible) {
      const v = new THREE.Vector3()
      this.labels.forEach((el, i) => {
        const slot = this.slots[i]
        if (!slot || !el) return
        v.set(slot.x, slot.y - this.slotScale * 0.5 - 0.09 + s.shelfY, 0.35).project(this.camera)
        el.style.transform = `translate(-50%, 0) translate(${((v.x + 1) / 2) * this.w}px, ${((1 - v.y) / 2) * this.h}px)`
      })
    }
    this.renderer.render(this.scene, this.camera)
  }

  /** Slot order for the labels: the travelling pair sits among the others. */
  slotLabels() {
    const list = SHELF.map(i => ({ label: i.label, shape: i.shape }))
    list.splice(this.heroSlot, 0, { label: HERO_SLOT, shape: 'square' })
    return list
  }

  get tall() { return this.portrait }

  dispose() {
    gsap.ticker.remove(this.tick)
    gsap.killTweensOf([this.swap, this.pointer, ...Object.values(this.kinds)])
    this.timeline?.kill()
    this.glasses.dispose()
    this.shelfGlasses.forEach(g => g.dispose())
    this.scene.traverse(o => {
      const m = o as THREE.Mesh
      if (m.isMesh) { m.geometry.dispose(); ([] as THREE.Material[]).concat(m.material).forEach(x => x.dispose()) }
    })
    this.textures.forEach(t => t?.dispose())
    this.trash.forEach(t => t.dispose())
    this.renderer.dispose()
  }
}
