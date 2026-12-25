import { useState } from 'react'
import { scenes } from './scenes'
import type { SceneId } from '../three/moments'
import type { LensId } from '../data/lenses'
import { asset } from '../lib/asset'

const pictures: Record<SceneId, { src: string; alt: string }> = {
  hero: { src: asset('images/still/hero.webp'), alt: 'Red glasses in front of the shop. The shop is sharp through the lenses and blurred around them.' },
  place: { src: asset('images/shop/front.webp'), alt: 'The Jems Optical shop front with its red eye logo' },
  inside: { src: asset('images/shop/inside.webp'), alt: 'Inside the shop, walls of frames above white and blue counters' },
  exam: { src: asset('images/shop/slit-lamp.webp'), alt: 'An eye examination at the slit lamp' },
  reading: { src: asset('images/shop/reading.webp'), alt: 'The screen of the machine that measures the eye' },
  lenses: { src: asset('images/still/lenses.webp'), alt: 'Red glasses taken apart, with the lenses in front of the frame' },
  frames: { src: asset('images/still/frames.webp'), alt: 'Six frame shapes on a shelf' },
  visit: { src: asset('images/still/visit.webp'), alt: 'Red glasses in an open blue case' },
}

/** The same content as a complete still page, for reduced motion and older devices. */
export function StillHome() {
  const [lens, setLens] = useState<LensId>('anti-reflective')
  return (
    <div className="still">
      {scenes.map(({ id, tone, Body }) => (
        <section key={id} id={id} className={`still-part still-${id}`} data-tone={tone}>
          <img src={pictures[id].src} alt={pictures[id].alt} loading={id === 'hero' ? 'eager' : 'lazy'} />
          <div className="still-text">
            <Body active still style="square" onStyle={() => {}} lens={lens} onLens={setLens} />
          </div>
        </section>
      ))}
    </div>
  )
}
