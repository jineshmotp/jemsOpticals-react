import { Link } from 'react-router-dom'
import { shop, testStatus, whatsappLink } from '../data/shop'
import { lenses, type LensId } from '../data/lenses'
import type { SceneId } from '../three/moments'
import type { StyleId } from '../three/glasses'
import { goTo } from '../lib/goTo'
import { FocusTitle } from './FocusTitle'
import { Phone, Pin, WhatsApp } from './Icons'
import TrueFocus from './reactbits/TrueFocus'

export interface SceneProps {
  active: boolean
  style: StyleId
  onStyle: (id: StyleId) => void
  lens: LensId
  onLens: (id: LensId) => void
  still?: boolean
}

const styles: { id: StyleId; label: string; path: string }[] = [
  { id: 'square', label: 'Square', path: 'M3 7q9-2 17 0 2 9-3 13-9 3-13-1Q2 14 3 7Zm41 0q-9-2-17 0-2 9 3 13 9 3 13-1 2-5 1-12ZM20 10q3.500-2 7 0' },
  { id: 'round', label: 'Round', path: 'M12 5a8.500 8.500 0 1 0 .1 0Zm23 0a8.500 8.500 0 1 0 .1 0ZM20 11q3.500-2.500 7 0' },
  { id: 'cat-eye', label: 'Cat-eye', path: 'M1 5q12 0 19 5-1 9-8 9T1 5Zm45 0q-12 0-19 5 1 9 8 9T46 5ZM20 11q3.500-2 7 0' },
  { id: 'rectangle', label: 'Rectangle', path: 'M4 8h15q2 5-1 10H6Q2 14 4 8Zm39 0H28q-2 5 1 10h12q4-4 2-10ZM20 11q3.500-2 7 0' },
]

const Hero = ({ active, style, onStyle, still }: SceneProps) => (
  <>
    <FocusTitle as="h1" active={active} text="We bring your world into focus" />
    <p className="lead">Eye tests, glasses and contact lenses at {shop.address.building.split(',')[0]}, Mankara.</p>
    <div className="actions">
      <a className="btn btn-red" href="#ask" onClick={e => { e.preventDefault(); goTo('ask') }}>Book an eye test</a>
      <Link viewTransition className="btn btn-line" to="/frames">See frames</Link>
    </div>
    {!still && (
      <fieldset className="styles">
        <legend>Change the frame</legend>
        {styles.map(s => (
          <label key={s.id}>
            <input type="radio" name="style" checked={style === s.id} onChange={() => onStyle(s.id)} />
            <svg viewBox="0 0 47 24" aria-hidden="true"><path d={s.path} /></svg>
            <span>{s.label}</span>
          </label>
        ))}
      </fieldset>
    )}
  </>
)

const Place = ({ active }: SceneProps) => (
  <>
    <FocusTitle active={active} text="Find us on the Ponnani road" />
    <p className="lead">{shop.address.building}. On the {shop.address.road}, {shop.address.landmark}.</p>
    <a className="btn btn-line" href={shop.map.directions} target="_blank" rel="noreferrer"><Pin />Get directions</a>
  </>
)

const Inside = ({ active }: SceneProps) => (
  <>
    <FocusTitle active={active} text="Come in and try them on" />
    <p className="lead">Frames for men, women and children, with sunglasses, contact lenses and a testing room under one roof.</p>
  </>
)

const Exam = ({ active }: SceneProps) => {
  const now = testStatus()
  return (
    <>
      <FocusTitle active={active} text="Have your eyes examined" />
      <p className="lead">Tests to assess your vision with {shop.optometrist.name}, {shop.optometrist.degree}.</p>
      <dl className="hours">
        {shop.testHoursText.map(h => <div key={h.days}><dt>{h.days}</dt><dd>{h.time}</dd></div>)}
      </dl>
      <div className="actions">
        <p className="status" data-open={now.open || undefined}>{now.text}</p>
        <Link viewTransition className="more" to="/eye-tests">About the test</Link>
      </div>
    </>
  )
}

const Reading = ({ active }: SceneProps) => (
  <>
    <FocusTitle active={active} text="Get your numbers right" />
    <p className="lead">Your prescription gives the exact values for each eye, for glasses or for contact lenses.</p>
    <a className="btn btn-red" href="#ask" onClick={e => { e.preventDefault(); goTo('ask') }}>Book an eye test</a>
  </>
)

const POWERS: Partial<Record<LensId, string>> = { bifocal: 'Far Near', progressive: 'Far Middle Near', trifocal: 'Far Middle Near' }

const Lenses = ({ active, lens, onLens, still }: SceneProps) => {
  const now = lenses.find(l => l.id === lens)!
  const words = POWERS[lens]
  return (
    <>
      <FocusTitle active={active} text="Choose the lens inside" />
      <fieldset className="lens-pick">
        <legend className="sr">Lens type</legend>
        {lenses.map(l => (
          <label key={l.id}>
            <input type="radio" name="lens" checked={lens === l.id} onChange={() => onLens(l.id)} />
            <span>{l.name}</span>
          </label>
        ))}
      </fieldset>
      <p className="lead lens-line" aria-live="polite">{now.line}</p>
      <div className="lens-focus" aria-hidden="true">
        {words && active && !still && <TrueFocus key={words} sentence={words} blurAmount={3} borderColor="#e5231b" borderWidth={3} cornerSize={11} animationDuration={0.45} pauseBetweenAnimations={0.9} />}
      </div>
      <Link viewTransition className="more" to="/lenses">Look through each lens</Link>
    </>
  )
}

const FramesScene = ({ active }: SceneProps) => (
  <>
    <FocusTitle active={active} text="Find your shape" />
    <div className="who">
      <Link viewTransition to="/frames?for=men">Men</Link>
      <Link viewTransition to="/frames?for=women">Women</Link>
      <Link viewTransition to="/frames?for=kids">Children</Link>
      <Link viewTransition to="/frames?for=sun">Sunglasses</Link>
      <Link viewTransition className="btn btn-blue" to="/frames">See all frames</Link>
    </div>
  </>
)

const Visit = ({ active }: SceneProps) => (
  <>
    <FocusTitle active={active} text="Ready when you are" />
    <p className="lead">Call or send a message, then come by for a test or a fitting.</p>
    <div className="actions">
      <a className="btn btn-red" href={`tel:${shop.phones[0].tel}`}><Phone />{shop.phones[0].label}</a>
      <a className="btn btn-line" href={whatsappLink('Hello Jems Optical, ')} target="_blank" rel="noreferrer"><WhatsApp />WhatsApp</a>
    </div>
  </>
)

export const scenes: { id: SceneId; tone: 'blue' | 'light'; Body: (p: SceneProps) => React.ReactNode }[] = [
  { id: 'hero', tone: 'blue', Body: Hero },
  { id: 'place', tone: 'blue', Body: Place },
  { id: 'inside', tone: 'blue', Body: Inside },
  { id: 'exam', tone: 'blue', Body: Exam },
  { id: 'reading', tone: 'blue', Body: Reading },
  { id: 'lenses', tone: 'light', Body: Lenses },
  { id: 'frames', tone: 'light', Body: FramesScene },
  { id: 'visit', tone: 'blue', Body: Visit },
]
