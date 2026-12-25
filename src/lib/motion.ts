import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { Flip } from 'gsap/Flip'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, Flip, useGSAP)
ScrollTrigger.config({ ignoreMobileResize: true })

/** The moving page needs motion allowed, WebGL and enough height to read the text. */
export const MOVING = '(prefers-reduced-motion: no-preference) and (min-height: 500px)'

let webgl: boolean | null = null
export function hasWebGL() {
  if (webgl === null) {
    try { webgl = !!document.createElement('canvas').getContext('webgl2') } catch { webgl = false }
  }
  return webgl
}

export { gsap, ScrollTrigger, Flip, useGSAP }
