import { lazy, Suspense, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { hasWebGL, MOVING, ScrollTrigger } from '../lib/motion'
import { goTo } from '../lib/goTo'
import { StillHome } from '../components/StillHome'
import { Ask } from '../components/Ask'

const Stage = lazy(() => import('../components/Stage'))

export function Home() {
  const [moving, setMoving] = useState(() => matchMedia(MOVING).matches && hasWebGL())
  const { hash } = useLocation()

  useEffect(() => {
    document.title = 'Jems Optical, Mankara'
    const q = matchMedia(MOVING)
    const change = () => setMoving(q.matches && hasWebGL())
    q.addEventListener('change', change)
    return () => q.removeEventListener('change', change)
  }, [])

  useEffect(() => {
    const id = hash.slice(1)
    if (!id) { scrollTo(0, 0); return }
    // Wait until the scene has set its scroll length.
    let tries = 0
    const wait = setInterval(() => {
      if (!moving || ScrollTrigger.getById('stage') || ++tries > 60) { clearInterval(wait); goTo(id, true) }
    }, 80)
    return () => clearInterval(wait)
  }, [hash, moving])

  return (
    <>
      {moving
        ? <Suspense fallback={<div className="stage-wait" />}><Stage onFail={() => setMoving(false)} /></Suspense>
        : <StillHome />}
      <Ask />
    </>
  )
}
