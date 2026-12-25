import { gsap, ScrollTrigger } from './motion'
import { LENGTH, MOMENTS, type SceneId } from '../three/moments'

/** Scrolls to a scene of the moving page, or to the section with that id. */
export function goTo(id: string, instant = false) {
  const stage = ScrollTrigger.getById('stage')
  let y: number | null = null
  if (stage && id in MOMENTS) y = stage.start + ((stage.end - stage.start) * MOMENTS[id as SceneId]) / LENGTH
  else {
    const el = document.getElementById(id)
    if (el) y = el.getBoundingClientRect().top + scrollY - 84
  }
  if (y === null) return
  if (instant || matchMedia('(prefers-reduced-motion: reduce)').matches) scrollTo(0, y)
  else gsap.to(window, { scrollTo: { y, autoKill: true }, duration: Math.min(2.4, 0.7 + Math.abs(scrollY - y) / 5200), ease: 'power2.inOut' })
}
