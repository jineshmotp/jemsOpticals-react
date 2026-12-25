import { useEffect, useRef, useState } from 'react'
import type { LensId } from '../data/lenses'
import { gsap, useGSAP } from '../lib/motion'
import { asset } from '../lib/asset'

type Sharp = 'none' | 'far' | 'middle' | 'near'
const DEPTH: LensId[] = ['bifocal', 'progressive', 'trifocal']

// The same square frame as the 3D glasses on the home page.
const RIM = 'M40 58C120 30 330 30 420 66C446 78 446 170 430 236C414 316 350 342 240 342C130 342 76 318 56 238C40 172 28 104 40 58ZM960 58C880 30 670 30 580 66C554 78 554 170 570 236C586 316 650 342 760 342C870 342 924 318 944 238C960 172 972 104 960 58Z'
const BRIDGE = 'M432 118Q500 74 568 118'

/** What is in front of the visitor: the shop far away, a screen in the middle, a page in the hand. */
function View({ sharp, desk }: { sharp: Sharp; desk: boolean }) {
  return (
    <div className="lt-view" data-sharp={sharp}>
      <img className="lt-far" src={asset('images/shop/front.webp')} alt="" draggable={false} />
      {desk && (
        <>
          <div className="lt-mid"><div><b>Screen</b><i /></div><div><b>Screen</b><i /></div></div>
          <div className="lt-near">
            <div><b>Page</b><i /><i /><i /></div>
            <div><b>Page</b><i /><i /><i /></div>
          </div>
        </>
      )}
    </div>
  )
}

/** Glasses to move over a blurred view. Left lens is an ordinary one, right lens is the chosen type. */
export function LensTry({ lens, name }: { lens: LensId; name: string }) {
  const box = useRef<HTMLDivElement>(null)
  const pair = useRef<HTMLDivElement>(null)
  const pos = useRef({ x: 0, y: 0 })
  const [sun, setSun] = useState(false)
  const desk = DEPTH.includes(lens)
  const api = useRef<{ draw: () => void; rest: (d: number) => void } | null>(null)

  useGSAP((_, contextSafe) => {
    const el = box.current!, p = pair.current!
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    // The pair moves and the view inside each lens moves the other way, so it stays in line with the background.
    const draw = () => {
      const { x, y } = pos.current
      p.style.transform = `translate3d(${x}px, ${y}px, 0)`
      p.querySelectorAll<HTMLElement>('.lt-glass').forEach(g => {
        const left = x + g.offsetLeft, top = y + g.offsetTop
        g.querySelectorAll<HTMLElement>('.lt-view').forEach(v => {
          v.style.width = `${el.clientWidth}px`; v.style.height = `${el.clientHeight}px`
          v.style.transform = `translate3d(${-left}px, ${-top}px, 0)`
        })
      })
    }
    const home = () => ({ x: (el.clientWidth - p.offsetWidth) / 2, y: (el.clientHeight - p.offsetHeight) * 0.56 })
    const rest = (duration: number) => { gsap.to(pos.current, { ...home(), duration: still ? 0 : duration, ease: 'power3.out', overwrite: true, onUpdate: draw, onComplete: draw }) }
    api.current = { draw, rest }

    const h = home()
    Object.assign(pos.current, still ? h : { x: -p.offsetWidth * 0.5, y: h.y })
    draw()
    rest(1.5)

    let grab: { x: number; y: number } | null = null
    const down = contextSafe!((e: PointerEvent) => { gsap.killTweensOf(pos.current); grab = { x: e.clientX - pos.current.x, y: e.clientY - pos.current.y }; el.setPointerCapture(e.pointerId) })
    const move = contextSafe!((e: PointerEvent) => {
      if (!grab) return
      gsap.to(pos.current, {
        x: gsap.utils.clamp(-p.offsetWidth * 0.4, el.clientWidth - p.offsetWidth * 0.6, e.clientX - grab.x),
        y: gsap.utils.clamp(-p.offsetHeight * 0.2, el.clientHeight - p.offsetHeight * 0.8, e.clientY - grab.y),
        duration: still ? 0 : 0.28, ease: 'power2.out', overwrite: true, onUpdate: draw,
      })
    })
    const up = () => { grab = null }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    let first = true
    const watch = new ResizeObserver(() => { if (first) { first = false; return } rest(0) })
    watch.observe(el)
    return () => {
      watch.disconnect()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, { scope: box })

  // A new lens type brings the glasses back to the place where the difference is easiest to see.
  const first = useRef(true)
  useEffect(() => {
    api.current?.draw()
    if (first.current) { first.current = false; return }
    api.current?.rest(0.7)
  }, [lens])
  const dark = lens === 'photochromic' && sun

  return (
    <div className="lt-wrap">
      <div className="lt" ref={box} data-lens={lens} data-sun={dark || undefined} aria-hidden="true">
        <View sharp="none" desk={desk} />
        <div className="lt-pair" ref={pair}>
          <div className="lt-glass lt-plain"><View sharp="far" desk={desk} /><span className="lt-coat" /></div>
          <div className="lt-glass lt-chosen">
            <View sharp="far" desk={desk} />
            {(lens === 'progressive' || lens === 'trifocal') && <div className="lt-zone lt-zone-mid"><View sharp="middle" desk /></div>}
            {desk && <div className="lt-zone lt-zone-near"><View sharp="near" desk /></div>}
            {(lens === 'bifocal' || lens === 'trifocal') && <span className="lt-line" />}
            <span className="lt-coat" />
          </div>
          <svg className="lt-frame" viewBox="0 0 1000 380">
            {[RIM, BRIDGE].map(d => <path key={d} className="lt-rim-shade" d={d} />)}
            {[RIM, BRIDGE].map(d => <path key={d} className="lt-rim" d={d} />)}
            {[RIM, BRIDGE].map(d => <path key={d} className="lt-rim-light" d={d} />)}
          </svg>
          <span className="lt-tag" style={{ left: '24%' }}>Ordinary</span>
          <span className="lt-tag" style={{ left: '76%' }}>{name}</span>
        </div>
        <p className="lt-hint">Drag the glasses</p>
      </div>
      {lens === 'photochromic' && (
        <button type="button" className="btn btn-blue lt-sun" aria-pressed={sun} onClick={() => setSun(!sun)}>{sun ? 'Go indoors' : 'Go out in the sun'}</button>
      )}
    </div>
  )
}
