import * as THREE from 'three'
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export type StyleId = 'square' | 'round' | 'oval' | 'cat-eye' | 'rectangle' | 'aviator'

interface Style {
  a: number; b: number; n: number
  flare: number; lift: number; droop: number
  rim: number; brow: number; endpiece: number
  gap: number; bridgeTop: number; bridgeH: number
  depth: number
}

/** Lens half-width, half-height and squareness, then how the rim grows around it. */
export const STYLES: Record<StyleId, Style> = {
  square: { a: 0.54, b: 0.44, n: 3.1, flare: 0.07, lift: 0.03, droop: 0, rim: 0.054, brow: 0.042, endpiece: 0.095, gap: 0.2, bridgeTop: 0.24, bridgeH: 0.15, depth: 0.1 },
  round: { a: 0.49, b: 0.475, n: 2.05, flare: 0.01, lift: 0, droop: 0, rim: 0.05, brow: 0.012, endpiece: 0.11, gap: 0.24, bridgeTop: 0.17, bridgeH: 0.1, depth: 0.09 },
  'cat-eye': { a: 0.56, b: 0.37, n: 2.4, flare: 0.05, lift: 0.24, droop: 0, rim: 0.05, brow: 0.06, endpiece: 0.1, gap: 0.2, bridgeTop: 0.13, bridgeH: 0.12, depth: 0.1 },
  rectangle: { a: 0.57, b: 0.34, n: 4.2, flare: 0.03, lift: 0.01, droop: 0, rim: 0.05, brow: 0.025, endpiece: 0.09, gap: 0.2, bridgeTop: 0.17, bridgeH: 0.12, depth: 0.09 },
  oval: { a: 0.53, b: 0.38, n: 2.15, flare: 0.02, lift: 0.02, droop: 0, rim: 0.045, brow: 0.015, endpiece: 0.1, gap: 0.22, bridgeTop: 0.16, bridgeH: 0.1, depth: 0.085 },
  aviator: { a: 0.55, b: 0.46, n: 2.25, flare: 0.16, lift: -0.05, droop: 0.2, rim: 0.026, brow: 0.008, endpiece: 0.07, gap: 0.24, bridgeTop: 0.3, bridgeH: 0.045, depth: 0.05 },
}

const CURVE = 0.085
const bend = (x: number) => -CURVE * x * x

/** Point on the right lens outline, nose side at -x. */
function lensPoint(s: Style, t: number): [number, number] {
  const c = Math.cos(t), v = Math.sin(t)
  let x = s.a * Math.sign(c) * Math.abs(c) ** (2 / s.n)
  let y = s.b * Math.sign(v) * Math.abs(v) ** (2 / s.n)
  x *= 1 + (s.flare * y) / s.b
  const out = Math.max(0, x / s.a)
  y += s.lift * out * out * (y > 0 ? 1 : 0.55)
  if (s.droop && y < 0) y *= 1 + s.droop * (1 - Math.abs(x + 0.1) / s.a)
  return [x, y]
}

function rimPoint(s: Style, t: number): [number, number] {
  const e = 0.012
  const [x, y] = lensPoint(s, t)
  const [x1, y1] = lensPoint(s, t - e)
  const [x2, y2] = lensPoint(s, t + e)
  const l = Math.hypot(x2 - x1, y2 - y1) || 1
  const nx = (y2 - y1) / l, ny = -(x2 - x1) / l
  const d = (t - 0.62) / 0.24
  const w = s.rim + s.brow * Math.max(0, Math.sin(t)) + s.endpiece * Math.exp(-d * d)
  return [x + nx * w, y + ny * w]
}

function frontShape(s: Style, cx: number) {
  const right: [number, number][] = []
  const from = Math.PI * 0.8, to = -Math.PI * 0.86
  for (let i = 0; i <= 200; i++) {
    const p = rimPoint(s, from + ((to - from) * i) / 200)
    right.push([Math.max(p[0] + cx, 0.03), p[1]])
  }
  const first = right[0], last = right[right.length - 1]
  const by = s.bridgeTop, bb = s.bridgeTop - s.bridgeH
  const curve = (p0: number[], c: number[], p1: number[]) =>
    Array.from({ length: 10 }, (_, i) => {
      const k = i / 10, m = 1 - k
      return [m * m * p0[0] + 2 * m * k * c[0] + k * k * p1[0], m * m * p0[1] + 2 * m * k * c[1] + k * k * p1[1]] as [number, number]
    })
  const half = [
    ...curve([0, by], [first[0] * 0.7, by], first),
    ...right,
    ...curve(last, [last[0] * 0.35, bb], [0, bb]),
  ]
  const mirrored = half.slice(1).reverse().map(([x, y]) => [-x, y] as [number, number])
  const shape = new THREE.Shape([...half, [0, bb] as [number, number], ...mirrored].map(([x, y]) => new THREE.Vector2(x, y)))
  for (const side of [1, -1]) {
    const hole = Array.from({ length: 140 }, (_, i) => {
      const [x, y] = lensPoint(s, (i / 140) * Math.PI * 2)
      return new THREE.Vector2(side * (x + cx), y)
    })
    shape.holes.push(new THREE.Path(hole))
  }
  return shape
}

function bendGeometry(g: THREE.BufferGeometry) {
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bend(p.getX(i)))
  return toCreasedNormals(g, 0.7)
}

function lensGeometry(s: Style, cx: number, side: number) {
  const rings = 14, segs = 96
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  for (let r = 0; r <= rings; r++) {
    const k = r / rings
    for (let i = 0; i <= segs; i++) {
      const [x, y] = lensPoint(s, (i / segs) * Math.PI * 2)
      const px = side * x * k * 1.01, py = y * k * 1.01
      pos.push(px, py, bend(px + side * cx) - bend(side * cx) + 0.07 * (1 - k * k))
      uv.push(px / s.a, py / s.b)
    }
  }
  const row = segs + 1
  for (let r = 0; r < rings; r++)
    for (let i = 0; i < segs; i++) {
      const a = r * row + i, b = a + 1, c = a + row, d = c + 1
      if (side > 0) idx.push(a, c, d, a, d, b)
      else idx.push(a, d, c, a, b, d)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function templeGeometry(thin: boolean) {
  const h = thin ? 0.022 : 0.062
  const s = new THREE.Shape()
  s.moveTo(0, h)
  s.bezierCurveTo(0.5, h, 0.9, h * 0.75, 1.35, h * 0.62)
  s.bezierCurveTo(1.6, h * 0.5, 1.75, -0.1, 1.86, -0.3)
  s.quadraticCurveTo(1.84, -0.38, 1.76, -0.33)
  s.bezierCurveTo(1.62, -0.12, 1.5, -h * 0.7, 1.3, -h * 0.62)
  s.bezierCurveTo(0.9, -h * 0.7, 0.4, -h, 0, -h)
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 3, curveSegments: 18 })
  g.translate(0, 0, -0.0175)
  g.rotateY(Math.PI / 2) // runs back along -z
  return toCreasedNormals(g, 0.7)
}

export interface GlassesOptions {
  style: StyleId
  frame: THREE.Material
  metal: THREE.Material
  lens: (side: 1 | -1) => THREE.Material
}

/** How far the lowest edge of a style is below its centre. */
export const foot = (id: StyleId) => STYLES[id].b * (1 + STYLES[id].droop) + STYLES[id].rim

/** One pair of glasses made of separate parts, so it can be folded and taken apart. */
export class Glasses {
  group = new THREE.Group()
  private body = new THREE.Group()
  private lensParts: { mesh: THREE.Mesh; side: number }[] = []
  private temples: { pivot: THREE.Group; side: number; x: number }[] = []
  private geometries: THREE.BufferGeometry[] = []
  /** Centre of the right lens, in the group's own units. */
  lensX = 0
  private lensZ = 0

  constructor(private o: GlassesOptions) {
    this.group.add(this.body)
    this.build(o.style)
  }

  build(id: StyleId) {
    this.geometries.forEach(g => g.dispose())
    this.geometries = []
    this.body.clear()
    this.lensParts = []
    this.temples = []
    const s = STYLES[id]
    const cx = s.a + s.gap / 2 + s.rim * 0.6
    this.lensX = cx
    const keep = <T extends THREE.BufferGeometry>(g: T) => (this.geometries.push(g), g)

    const bevel = Math.min(0.02, s.rim * 0.36)
    const front = new THREE.ExtrudeGeometry(frontShape(s, cx), {
      depth: s.depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4,
    })
    front.translate(0, 0, -s.depth / 2)
    this.body.add(new THREE.Mesh(keep(bendGeometry(front)), this.o.frame))

    for (const side of [1, -1] as const) {
      const lens = new THREE.Mesh(keep(lensGeometry(s, cx, side)), this.o.lens(side))
      this.lensZ = bend(cx) - 0.015
      lens.position.set(side * cx, 0, this.lensZ)
      lens.renderOrder = 2
      this.lensParts.push({ mesh: lens, side })
      this.body.add(lens)

      const [ex, ey] = rimPoint(s, 0.62)
      const hx = cx + ex - 0.035
      const pivot = new THREE.Group()
      pivot.position.set(side * hx, ey - 0.055, bend(hx) - s.depth / 2)
      const thin = id === 'aviator'
      pivot.add(new THREE.Mesh(keep(templeGeometry(thin)), this.o.frame))
      const hinge = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.02, 0.02, 0.09, 14)), this.o.metal)
      hinge.position.set(-side * 0.03, 0, 0.005)
      pivot.add(hinge)
      this.temples.push({ pivot, side, x: side * hx })
      this.body.add(pivot)

      if (!thin) {
        for (const k of [0, 1]) {
          const rivet = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.013, 0.013, 0.012, 16)), this.o.metal)
          rivet.rotation.x = Math.PI / 2
          const rx = cx + ex - 0.075 - k * 0.012
          rivet.position.set(side * rx, ey - 0.045 - k * 0.045, bend(rx) + s.depth / 2 + bevel)
          this.body.add(rivet)
        }
      } else {
        const bar = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.013, 0.013, 0.62, 10)), this.o.frame)
        bar.rotation.z = Math.PI / 2
        bar.position.set(0, 0.44, 0.0)
        if (side === 1) this.body.add(bar)
      }
    }
    this.pose(this.last.explode, this.last.fold)
  }

  private last = { explode: 0, fold: 0 }

  pose(explode: number, fold: number) {
    this.last = { explode, fold }
    for (const { mesh, side } of this.lensParts) {
      mesh.position.x = side * (this.lensX + explode * 0.1)
      mesh.position.z = this.lensZ + explode * 0.85
    }
    for (const { pivot, side, x } of this.temples) {
      pivot.position.x = x + side * explode * 0.42
      pivot.rotation.y = side * fold * (side > 0 ? 1.62 : 1.5)
    }
  }

  dispose() {
    this.geometries.forEach(g => g.dispose())
  }
}
