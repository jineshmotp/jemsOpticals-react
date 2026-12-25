import { useRef } from 'react'
import { contacts, type ContactId } from '../data/contacts'
import { gsap, useGSAP } from '../lib/motion'

const rays = Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return `M${80 + Math.cos(a) * 12} ${50 + Math.sin(a) * 12}L${80 + Math.cos(a) * 25} ${50 + Math.sin(a) * 25}` }).join('')

function Eye({ id }: { id: ContactId }) {
  return (
    <svg className={`eye eye-${id}`} viewBox="0 0 160 100" aria-hidden="true">
      <defs><clipPath id={`lid-${id}`}><path d="M6 52Q80-26 154 52 80 122 6 52Z" /></clipPath></defs>
      <g clipPath={`url(#lid-${id})`}>
        <rect width="160" height="100" fill="#fff" />
        <g className="eye-iris"><circle cx="80" cy="50" r="28" /><path d={rays} /></g>
        <circle cx="80" cy="50" r="11.500" fill="#07183a" />
        <g className="eye-lens">
          <circle className="eye-lens-tint" cx="80" cy="50" r="28" />
          {id !== 'power' && <path className="eye-lens-rays" d={rays} />}
          {id === 'multifocal' && <><circle className="eye-ring" cx="80" cy="50" r="24" /><circle className="eye-ring" cx="80" cy="50" r="17" /></>}
          {(id === 'colour' || id === 'artificial') && <circle cx="80" cy="50" r="11" fill="#07183a" />}
          <circle className="eye-edge" cx="80" cy="50" r="34" />
          <path className="eye-shine" d="M58 34q6-10 18-12" />
        </g>
      </g>
      <path className="eye-lid" d="M6 52Q80-26 154 52 80 122 6 52Z" />
    </svg>
  )
}

/** Four eyes. A contact lens settles on each one when the row is scrolled into view. */
export function ContactEyes() {
  const row = useRef<HTMLUListElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('li', row.current).forEach((li, i) => {
        gsap.timeline({ scrollTrigger: { trigger: li, start: 'top 78%' }, delay: innerWidth > 767 ? i * 0.16 : 0 })
          .from(li.querySelector('.eye-lens'), { y: -96, duration: 0.9, ease: 'power3.out' })
          .to(li.querySelector('.eye'), { scaleY: 0.08, transformOrigin: '50% 52%', duration: 0.09, repeat: 1, yoyo: true }, '-=0.15')
      })
    })
  }, { scope: row })
  return (
    <ul className="eyes" ref={row}>
      {contacts.map(c => <li key={c.id}><Eye id={c.id} /><h3>{c.name}</h3><p>{c.line}</p></li>)}
    </ul>
  )
}
