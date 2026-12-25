import { useRef } from 'react'
import { gsap, useGSAP } from '../lib/motion'

/** A photo that comes into focus as it is scrolled into view. Only opacity moves, so it is light on a phone. */
export function FocusPhoto({ src, alt, className = '', position }: { src: string; alt: string; className?: string; position?: string }) {
  const box = useRef<HTMLDivElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo('.fph-blur', { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: box.current, start: 'top 88%', end: 'top 38%', scrub: 0.4 } })
    })
  }, { scope: box })
  return (
    <div className={`fph ${className}`} ref={box}>
      <img src={src} alt={alt} loading="lazy" style={{ objectPosition: position }} />
      <img className="fph-blur" src={src} alt="" aria-hidden="true" loading="lazy" style={{ objectPosition: position }} />
    </div>
  )
}
