import { useMemo, useState } from 'react'
import Stepper, { Step } from './reactbits/Stepper'
import { shop, whatsappLink } from '../data/shop'
import { Pin } from './Icons'

const needs = ['An eye test', 'New glasses', 'Sunglasses', 'Contact lenses', 'New lenses in my frame']
const times = ['Morning', 'Afternoon', 'Evening']

const stepperLook = {
  '--stepper-frame': '#fff', '--stepper-ink': '#0a2450', '--stepper-muted': '#4b628a', '--stepper-well': '#e8f2fc',
  '--stepper-frame-shadow': '0 30px 60px -34px rgb(6 40 94 / 0.5)',
} as React.CSSProperties

function nextDays() {
  const out: { key: string; day: string; date: string; sunday: boolean }[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(Date.now() + i * 86_400_000)
    const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', ...o })
    const day = f({ weekday: 'long' })
    out.push({ key: String(i), day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : day, date: f({ day: 'numeric', month: 'short' }), sunday: day === 'Sunday' })
  }
  return out
}

/** Three short questions become a WhatsApp message (React Bits Stepper). */
export function Ask({ map = true }: { map?: boolean }) {
  const days = useMemo(nextDays, [])
  const [need, setNeed] = useState(needs[0])
  const [day, setDay] = useState(days[1].key)
  const [time, setTime] = useState(times[0])
  const [name, setName] = useState('')
  const chosen = days[Number(day)]
  const when = chosen.sunday ? 'Morning' : time
  const message = `Hello Jems Optical, I would like to ask about: ${need.toLowerCase()}. Can I come on ${chosen.day.toLowerCase() === 'today' || chosen.day === 'Tomorrow' ? `${chosen.day.toLowerCase()} (${chosen.date})` : `${chosen.day}, ${chosen.date}`}, ${when.toLowerCase()}?${name.trim() ? ` My name is ${name.trim()}.` : ''}`

  return (
    <section className="ask" id="ask">
      <div className="ask-in">
        <div className="ask-text">
          <h2>Ask for a time</h2>
          <p>Answer three questions and we will write the WhatsApp message for you. Nothing is sent until you press send in WhatsApp.</p>
        </div>
        <Stepper
          className="ask-steps" theme="light" accentColor="#0a4596" width="100%" radius={26} style={stepperLook}
          nextButtonText="Next" completeButtonText="Open WhatsApp"
          onFinalStepCompleted={() => window.open(whatsappLink(message), '_blank', 'noopener')}
          completedContent={
            <div className="ask-done">
              <h3>Your message is ready</h3>
              <p>Press send in WhatsApp. If it did not open, use this link.</p>
              <a className="btn btn-blue" href={whatsappLink(message)} target="_blank" rel="noreferrer">Open WhatsApp</a>
            </div>
          }
        >
          <Step title="What">
            <fieldset className="chips">
              <legend>What do you need?</legend>
              {needs.map(n => <label key={n}><input type="radio" name="need" checked={need === n} onChange={() => setNeed(n)} /><span>{n}</span></label>)}
            </fieldset>
          </Step>
          <Step title="When">
            <fieldset className="chips chips-days">
              <legend>Which day?</legend>
              {days.map(d => <label key={d.key}><input type="radio" name="day" checked={day === d.key} onChange={() => setDay(d.key)} /><span>{d.day}<small>{d.date}</small></span></label>)}
            </fieldset>
            <fieldset className="chips">
              <legend>What time?</legend>
              {times.map(t => <label key={t}><input type="radio" name="time" disabled={chosen.sunday && t !== 'Morning'} checked={when === t} onChange={() => setTime(t)} /><span>{t}</span></label>)}
            </fieldset>
            {chosen.sunday && <p className="ask-note">On Sundays, eye tests are from 9 am to 1 pm.</p>}
          </Step>
          <Step title="Send">
            <label className="field">Your name, if you like<input type="text" autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label>
            <p className="bubble">{message}</p>
          </Step>
        </Stepper>
      </div>
      {map && <ShopMap card />}
    </section>
  )
}

/** Google Maps loads only when it is asked for. */
export function ShopMap({ card = false }: { card?: boolean }) {
  const [on, setOn] = useState(false)
  return (
    <div className="map">
      {on
        ? <iframe title="Map showing Jems Optical in Mankara" src={shop.map.embed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
        : <button type="button" className="map-open" onClick={() => setOn(true)}><Pin /><span><strong>Show the map</strong>Loads Google Maps</span></button>}
      {card && (
        <div className="map-card">
          <h3>Find the shop</h3>
          <address>{shop.address.building}<br />{shop.address.road}<br />{shop.address.landmark}<br />{shop.address.town}</address>
          <a className="btn btn-blue" href={shop.map.directions} target="_blank" rel="noreferrer">Get directions</a>
        </div>
      )}
    </div>
  )
}
