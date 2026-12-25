import { useRef, useState } from 'react'
import { rx, type RxId } from '../data/prescription'
import { gsap, useGSAP } from '../lib/motion'

const rows = [['E', 74], ['F P', 46], ['T O Z', 32], ['L P E D', 23], ['P E C F D', 17]] as const
/** Blur across, blur down and turn of the letters, without the lens. */
const blur: Record<RxId, [number, number, number]> = { sph: [5.5, 5.5, 0], cyl: [8, 0.2, 0], axis: [8, 0.2, 55], add: [0, 0, 0] }

/** Tap a column of the prescription to see what it puts right. */
export function Prescription() {
  const [id, setId] = useState<RxId>('sph')
  const [on, setOn] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const live = useRef({ x: blur.sph[0], y: blur.sph[1], a: 0, n: 0 })
  const now = rx.find(r => r.id === id)!

  useGSAP(() => {
    const [x, y, a] = blur[id]
    const q = gsap.utils.selector(box)
    const draw = () => {
      const v = live.current
      q('.rx-blur')[0].setAttribute('stdDeviation', `${v.x} ${v.y}`)
      q('.rx-near-blur')[0].setAttribute('stdDeviation', `${v.n}`)
      q('.rx-turn')[0].setAttribute('transform', `rotate(${v.a} 150 130)`)
      q('.rx-back')[0].setAttribute('transform', `rotate(${-v.a} 150 130)`)
    }
    gsap.to(live.current, {
      x: on ? 0 : x, y: on ? 0 : y, a, n: !on && id === 'add' ? 3.4 : 0,
      duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 0.8, ease: 'power2.inOut', overwrite: true, onUpdate: draw, onComplete: draw,
    })
  }, { dependencies: [id, on], scope: box })

  return (
    <div className="rx" ref={box}>
      <div className="rx-sheet">
        <table>
          <caption className="sr">Example prescription</caption>
          <thead>
            <tr><td />{rx.map(r => (
              <th key={r.id} scope="col" data-on={id === r.id || undefined}>
                <button type="button" aria-pressed={id === r.id} onClick={() => { setId(r.id); setOn(false) }}>{r.short}<span className="sr">, {r.name}</span></button>
              </th>
            ))}</tr>
          </thead>
          <tbody>
            {(['right', 'left'] as const).map(side => (
              <tr key={side}><th scope="row">{side === 'right' ? 'Right' : 'Left'}<span> eye</span></th>{rx.map(r => <td key={r.id} data-on={id === r.id || undefined}>{r[side]}</td>)}</tr>
            ))}
          </tbody>
        </table>
        <div className="rx-say" aria-live="polite"><h3>{now.name}</h3><p>{now.line}</p></div>
        <p className="rx-pd"><strong>PD</strong> is the distance between your pupils in millimetres. It puts the centre of each lens in front of your eye.</p>
        <p className="small">Example numbers. The picture shows the idea and is not an eye test.</p>
      </div>
      <div className="rx-chart">
        <svg viewBox={id === 'add' ? '0 0 300 300' : '40 6 220 236'} role="img" aria-label={on ? 'Letters, clear with the lens' : id === 'add' ? 'Far letters are clear, the page in the hand is blurred' : 'Letters, blurred without the lens'}>
          <defs>
            <filter id="rx-f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur className="rx-blur" stdDeviation="5.5 5.5" /></filter>
            <filter id="rx-n" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur className="rx-near-blur" stdDeviation="0" /></filter>
          </defs>
          <g className="rx-turn"><g filter="url(#rx-f)"><rect x="-60" y="-60" width="420" height="420" fill="#fff" fillOpacity="0" /><g className="rx-back">
            {rows.map(([t, size], i) => <text key={t} x="150" y={[74, 126, 166, 197, 222][i]} fontSize={size} textAnchor="middle">{t}</text>)}
          </g></g></g>
          <g className="rx-page" data-on={id === 'add' || undefined} filter="url(#rx-n)">
            <rect x="60" y="188" width="180" height="104" rx="8" />
            <text x="76" y="214" fontSize="15">In your hand</text>
            <path d="M76 230h148M76 244h136M76 258h148M76 272h92" />
          </g>
        </svg>
        <button type="button" className="btn btn-red" aria-pressed={on} onClick={() => setOn(!on)}>{on ? 'Take the lens away' : 'Put the lens in'}</button>
      </div>
    </div>
  )
}
