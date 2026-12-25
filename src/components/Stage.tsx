import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { gsap, ScrollTrigger, useGSAP } from '../lib/motion'
import { goTo } from '../lib/goTo'
import { GlassesStage } from '../three/stage'
import type { StyleId } from '../three/glasses'
import { LENGTH, WINDOWS, type SceneId } from '../three/moments'
import type { LensId } from '../data/lenses'
import { scenes } from './scenes'

/** The moving home page: one pair of glasses carries the visitor from part to part. */
export default function Stage({ onFail }: { onFail: () => void }) {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const labels = useRef<(HTMLAnchorElement | null)[]>([])
  const stage = useRef<GlassesStage | null>(null)
  const [active, setActive] = useState<SceneId | null>('hero')
  const [style, setStyle] = useState<StyleId>('square')
  const [lens, setLens] = useState<LensId>('anti-reflective')
  const [ready, setReady] = useState(false)
  const [shelf, setShelf] = useState<{ label: string; shape: string }[]>([])

  useGSAP(() => {
    let three: GlassesStage
    try { three = new GlassesStage(canvas.current!, () => setReady(true)) } catch { onFail(); return }
    stage.current = three
    three.setLens('anti-reflective', true)

    let current: SceneId | null = 'hero'
    const follow = () => {
      const t = (three.timeline?.progress() ?? 0) * LENGTH
      const next = scenes.find(s => t >= WINDOWS[s.id][0] && t <= WINDOWS[s.id][1])?.id ?? null
      if (next !== current) { current = next; setActive(next) }
    }
    const start = () => {
      ScrollTrigger.getById('stage')?.kill()
      const tl = three.buildTimeline()
      tl.eventCallback('onUpdate', () => { three.touch(); follow() })
      ScrollTrigger.create({ id: 'stage', trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.5, animation: tl, refreshPriority: 1 })
      setShelf(three.slotLabels())
    }
    start()

    let width = innerWidth, height = innerHeight
    const resize = () => {
      // Phones change height while the address bar hides; only a real change rebuilds the scene.
      if (innerWidth === width && Math.abs(innerHeight - height) < 160) return
      width = innerWidth; height = innerHeight
      three.resize()
      start()
      ScrollTrigger.refresh()
    }
    addEventListener('resize', resize)

    const el = canvas.current!
    let from: number | null = null
    const down = (e: PointerEvent) => { from = e.clientX; el.setPointerCapture(e.pointerId) }
    const move = (e: PointerEvent) => {
      if (from !== null) { three.drag(e.clientX - from); from = e.clientX }
    }
    const up = () => { if (from !== null) { from = null; three.release() } }
    const tilt = (e: PointerEvent) => { if (e.pointerType === 'mouse') three.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1) }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    addEventListener('pointermove', tilt)
    return () => {
      removeEventListener('resize', resize)
      removeEventListener('pointermove', tilt)
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      three.dispose()
      stage.current = null
    }
  }, { scope: root })

  useEffect(() => { stage.current?.setLabels(labels.current.filter(Boolean) as HTMLElement[]) }, [shelf])
  useEffect(() => { if (ready) gsap.to(canvas.current, { opacity: 1, duration: 0.9, ease: 'power2.out' }) }, [ready])

  // Someone using the Tab key is taken to the part of the page that holds the focused link.
  const focus = (id: SceneId) => (e: React.FocusEvent) => {
    if (active !== id && (e.target as HTMLElement).matches(':focus-visible')) goTo(id, true)
  }

  return (
    <section className="stage" ref={root} aria-label="Jems Optical">
      <div className="stage-view">
        <canvas ref={canvas} className="stage-canvas" aria-hidden="true" />
        {scenes.map(({ id, tone, Body }) => (
          <div key={id} id={`scene-${id}`} className={`scene scene-${id}`} data-tone={tone} data-on={active === id || undefined} onFocus={focus(id)}>
            <Body
              active={active === id && ready}
              style={style}
              onStyle={s => { setStyle(s); stage.current?.setStyle(s) }}
              lens={lens}
              onLens={l => { setLens(l); stage.current?.setLens(l) }}
            />
          </div>
        ))}
        <nav className="shelf-labels" data-on={active === 'frames' || undefined} aria-label="Frame shapes" onFocus={focus('frames')}>
          {shelf.map((s, i) => (
            <Link viewTransition key={s.label} ref={el => { labels.current[i] = el }} to={`/frames?shape=${s.shape}`}>{s.label}</Link>
          ))}
        </nav>
        <p className="scroll-hint" data-on={(active === 'hero' && ready) || undefined} aria-hidden="true">Scroll to look through</p>
      </div>
    </section>
  )
}
