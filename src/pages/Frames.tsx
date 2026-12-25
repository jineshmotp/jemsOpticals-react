import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { faces, frames, shapeNames, type Face, type FrameStyle, type Shape } from '../data/frames'
import { whatsappLink } from '../data/shop'
import { usePage } from '../lib/usePage'
import { Flip, gsap, useGSAP } from '../lib/motion'
import GlareHover from '../components/reactbits/GlareHover'
import { Plus, Tick, WhatsApp } from '../components/Icons'

const people = { all: 'Everyone', men: 'Men', women: 'Women', kids: 'Children', sun: 'Sunglasses' } as const
type Who = keyof typeof people

const outline: Record<Face, string> = {
  round: 'M40 8c20 0 30 14 30 33 0 21-13 35-30 35S10 62 10 41C10 22 20 8 40 8Z',
  oval: 'M40 5c17 0 26 14 26 33 0 23-11 41-26 41S14 61 14 38C14 19 23 5 40 5Z',
  square: 'M40 7c19 0 28 9 28 27v20c0 9-13 23-28 23S12 63 12 54V34C12 16 21 7 40 7Z',
  heart: 'M40 7c21 0 31 11 29 28-2 21-17 44-29 44S13 56 11 35C9 18 19 7 40 7Z',
}

const STORE = 'jems-list'
const readList = (): string[] => { try { return JSON.parse(sessionStorage.getItem(STORE) ?? '[]') } catch { return [] } }

export function Frames() {
  const [params, setParams] = useSearchParams()
  const face = (params.get('face') as Face) in faces ? (params.get('face') as Face) : null
  const shape = (params.get('shape') as Shape) in shapeNames ? (params.get('shape') as Shape) : null
  const who: Who = (params.get('for') as Who) in people ? (params.get('for') as Who) : 'all'
  const [list, setList] = useState<string[]>(readList)
  const grid = useRef<HTMLUListElement>(null)
  const before = useRef<Flip.FlipState | null>(null)

  usePage('Frames', 'Frame styles for men, women and children, and sunglasses, at Jems Optical in Mankara. Find a shape for your face and ask about it.')
  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(list)) } catch { /* private window */ } }, [list])

  const set = (key: string, value: string | null) => {
    if (grid.current) before.current = Flip.getState(grid.current.children)
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    if (key === 'face') next.delete('shape')
    if (key === 'shape') next.delete('face')
    setParams(next, { replace: true, preventScrollReset: true })
  }

  const shown = useMemo(() => {
    const ok = (f: FrameStyle) =>
      (who === 'all' || (who === 'sun' ? f.sun : f.wearers.includes(who))) &&
      (!shape || f.shape === shape) && (!face || faces[face].shapes.includes(f.shape))
    const list = frames.filter(ok)
    return face ? list.sort((a, b) => faces[face].shapes.indexOf(a.shape) - faces[face].shapes.indexOf(b.shape)) : list
  }, [who, shape, face])

  const { contextSafe } = useGSAP({ scope: grid })
  // The cards slide to their new places when a filter changes.
  useLayoutEffect(() => {
    const state = before.current
    before.current = null
    if (!state || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    contextSafe(() => {
      Flip.from(state, {
        duration: 0.55, ease: 'power3.inOut', targets: grid.current!.children,
        onEnter: els => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.4, clearProps: 'opacity,transform' }),
      })
    })()
  }, [shown, contextSafe])

  const toggle = (id: string) => setList(l => (l.includes(id) ? l.filter(x => x !== id) : [...l, id]))
  const chosen = frames.filter(f => list.includes(f.id))
  const message = `Hello Jems Optical, do you have these frames in the shop: ${chosen.map(f => f.name.toLowerCase()).join(', ')}?`

  return (
    <div className="fp" data-list={chosen.length > 0 || undefined}>
      <div className="fp-head">
        <h1>Frames</h1>
        <p>Pick your face shape to see what tends to suit it. Add the ones you like and ask us about them in one message.</p>
      </div>

      <fieldset className="faces">
        <legend>Your face shape</legend>
        {(Object.keys(faces) as Face[]).map(f => (
          <label key={f}>
            <input type="checkbox" checked={face === f} onChange={() => set('face', face === f ? null : f)} />
            <span className="face-art">
              <svg viewBox="0 0 80 84" aria-hidden="true">
                <path className="face-skin" d={outline[f]} />
                <path className="face-specs" d="M18 34h17q1 11-7 12-9 0-10-12Zm44 0H45q-1 11 7 12 9 0 10-12ZM35 37q5-3 10 0" />
                <path className="face-line" d="M33 62q7 5 14 0" />
              </svg>
            </span>
            <span>{faces[f].name}</span>
          </label>
        ))}
      </fieldset>
      <p className="face-advice" aria-live="polite">{face ? `${faces[face].line} A starting point only: try a few on in the shop.` : ''}</p>

      <div className="filters">
        <fieldset className="chips">
          <legend className="sr">Who is it for</legend>
          {(Object.keys(people) as Who[]).map(w => (
            <label key={w}><input type="radio" name="who" checked={who === w} onChange={() => set('for', w === 'all' ? null : w)} /><span>{people[w]}</span></label>
          ))}
        </fieldset>
        <label className="shape-select">Shape
          <select value={shape ?? ''} onChange={e => set('shape', e.target.value || null)}>
            <option value="">Any</option>
            {(Object.keys(shapeNames) as Shape[]).map(s => <option key={s} value={s}>{shapeNames[s]}</option>)}
          </select>
        </label>
        <p className="count" role="status">{shown.length} {shown.length === 1 ? 'style' : 'styles'}</p>
      </div>

      <ul className="cards" ref={grid}>
        {shown.map(f => {
          const on = list.includes(f.id)
          return (
            <li key={f.id} data-flip-id={f.id}>
              <GlareHover className="card" background="transparent" borderColor="transparent" borderRadius="22px" glareColor="#ffffff" glareOpacity={0.75} glareSize={26} transitionDuration={800} rimGlint={false}>
                <div className="card-pic"><img src={f.image} width="370" height="310" alt={f.name} loading="lazy" /></div>
              </GlareHover>
              <div className="card-text">
                <h2>{f.name}</h2>
                <p>{f.note}</p>
                <button type="button" className="add" aria-pressed={on} onClick={() => toggle(f.id)}>
                  {on ? <Tick /> : <Plus />}{on ? 'On my list' : 'Add to my list'}<span className="sr">: {f.name}</span>
                </button>
              </div>
            </li>
          )
        })}
      </ul>
      {shown.length === 0 && (
        <div className="none">
          <p>No style here matches all your choices. The shop has more on its walls.</p>
          <button className="btn btn-blue" type="button" onClick={() => setParams({}, { replace: true })}>Show all frames</button>
        </div>
      )}
      <p className="small fp-note">Photos show frame styles, not a stock list. Ask us what is in the shop today.</p>

      <div className="mylist" data-on={chosen.length > 0 || undefined} inert={chosen.length === 0}>
        <span className="mylist-pics" aria-hidden="true">{chosen.slice(-3).map(f => <img key={f.id} src={f.image} alt="" />)}</span>
        <p><strong>{chosen.length} chosen</strong><button type="button" onClick={() => setList([])}>Clear</button></p>
        <a className="btn btn-red" href={whatsappLink(message)} target="_blank" rel="noreferrer"><WhatsApp />Ask about {chosen.length === 1 ? 'it' : 'them'}</a>
      </div>
    </div>
  )
}
