import { useState } from 'react'
import { shop, whatsappLink } from '../data/shop'
import { usePage } from '../lib/usePage'
import { Ask, ShopMap } from '../components/Ask'
import { FocusPhoto } from '../components/FocusPhoto'
import { FocusTitle } from '../components/FocusTitle'
import { Hours } from '../components/Hours'
import { Phone, Pin, WhatsApp } from '../components/Icons'
import { asset } from '../lib/asset'

export function Visit() {
  usePage('Visit', `Jems Optical, ${shop.address.building}, on the ${shop.address.road}, ${shop.address.landmark}. Phone, WhatsApp, directions and eye test hours.`)
  const [film, setFilm] = useState(false)
  return (
    <div className="pg">
      <section className="vs-top" data-tone="blue">
        <div className="vs-front"><img src={asset('images/shop/front.webp')} alt="The Jems Optical shop front with its red eye logo" fetchPriority="high" /></div>
        <div className="vs-in">
          <div className="vs-where">
            <FocusTitle as="h1" active text="Visit the shop" />
            <address className="lead">{shop.address.building}, on the {shop.address.road}, {shop.address.landmark}. {shop.address.town}.</address>
            <div className="actions">
              <a className="btn btn-red" href={shop.map.directions} target="_blank" rel="noreferrer"><Pin />Get directions</a>
              <a className="btn btn-line" href={whatsappLink('Hello Jems Optical, ')} target="_blank" rel="noreferrer"><WhatsApp />WhatsApp</a>
            </div>
          </div>
          <div className="vs-call">
            <h2>Eye test hours</h2>
            <Hours />
            <ul>
              {shop.phones.map(p => <li key={p.tel}><a href={`tel:${p.tel}`}><Phone />{p.label}</a></li>)}
              <li className="vs-mail"><a href={`mailto:${shop.email}`}>{shop.email}</a></li>
            </ul>
          </div>
        </div>
      </section>

      <section className="vs-look">
        <div className="vs-look-text">
          <h2>Look around first</h2>
          <p>Frames for men, women and children, sunglasses, contact lenses and a testing room.</p>
        </div>
        <FocusPhoto className="vs-inside" src={asset('images/shop/inside.webp')} alt="Inside the shop, walls of frames above white and blue counters" position="100% 50%" />
        <div className="vs-film">
          {film
            ? <iframe title="Film about Jems Optical" src={`https://www.youtube-nocookie.com/embed/${shop.video}?autoplay=1&rel=0`} allow="autoplay; encrypted-media; fullscreen" allowFullScreen />
            : <button type="button" onClick={() => setFilm(true)}><img src={asset('images/shop/video.webp')} alt="" loading="lazy" /><span><strong>Play the film</strong>Loads YouTube</span></button>}
        </div>
        <ShopMap />
      </section>
      <Ask map={false} />
    </div>
  )
}
