import { useSearchParams } from 'react-router-dom'
import { lenses, type LensId } from '../data/lenses'
import { care } from '../data/contacts'
import { whatsappLink } from '../data/shop'
import { usePage } from '../lib/usePage'
import { LensTry } from '../components/LensTry'
import { ContactEyes } from '../components/ContactEyes'
import { WhatsApp } from '../components/Icons'
import { asset } from '../lib/asset'

const line: Record<LensId, string> = {
  'anti-reflective': 'A coating that cuts glare from headlights and screens. The ordinary lens shows the reflections it removes.',
  'blue-cut': 'Filters part of the blue light. White looks a little warmer, and the lens gives off a faint blue reflection.',
  photochromic: 'Clear indoors. Darkens by itself in sunlight, then clears again inside.',
  bifocal: 'Two powers in one lens. Look straight ahead for far, and down through the small window to read.',
  progressive: 'Far, middle and near run into each other, with no visible line.',
  trifocal: 'Three powers with visible lines: far on top, a band for the middle, and near below.',
}

export function Lenses() {
  usePage('Lenses', 'Look through six types of spectacle lens and four types of contact lens at Jems Optical in Mankara.')
  const [params, setParams] = useSearchParams()
  const now = lenses.find(l => l.id === params.get('type')) ?? lenses[0]

  return (
    <div className="pg lp">
      <section className="lp-try" aria-labelledby="lp-title">
        <div className="lp-head">
          <h1 id="lp-title">Lenses</h1>
          <p>Choose a type and look through it. The left lens stays an ordinary one, so you can compare.</p>
        </div>
        <fieldset className="lens-pick">
          <legend className="sr">Lens type</legend>
          {lenses.map(l => (
            <label key={l.id}>
              <input type="radio" name="type" checked={now.id === l.id} onChange={() => setParams({ type: l.id }, { replace: true, preventScrollReset: true })} />
              <span>{l.name}</span>
            </label>
          ))}
        </fieldset>
        <LensTry lens={now.id} name={now.name} />
        <div className="lp-say">
          <div aria-live="polite"><h2>{now.name}</h2><p>{line[now.id]}</p></div>
          <a className="btn btn-red" href={whatsappLink(`Hello Jems Optical, I would like to ask about ${now.name.toLowerCase()} lenses.`)} target="_blank" rel="noreferrer"><WhatsApp />Ask about this lens</a>
        </div>
        <p className="small">A drawing to show the idea. The real effect depends on your eyes and your prescription. We cut the lenses and fit them in the frame you choose.</p>
      </section>

      <section className="lp-contacts" data-tone="blue">
        <div className="lp-contacts-head">
          <h2>Contact lenses</h2>
          <p className="lead">Have your eyes checked before you wear any contact lens, coloured ones too.</p>
        </div>
        <ContactEyes />
      </section>

      <section className="lp-care">
        <img src={asset('images/care/kit.webp')} width="370" height="310" loading="lazy" alt="A Jems Optical lens cloth, a bottle of lens cleaner and the shop's card" />
        <div>
          <h2>Keep them clear</h2>
          <dl>{care.map(c => <div key={c.name}><dt>{c.name}</dt><dd>{c.line}</dd></div>)}</dl>
        </div>
      </section>
    </div>
  )
}
