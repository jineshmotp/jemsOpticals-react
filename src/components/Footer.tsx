import { Link } from 'react-router-dom'
import { shop } from '../data/shop'
import { asset } from '../lib/asset'

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-in">
        <span className="foot-logo"><img src={asset('images/logo.webp')} width="640" height="225" alt="Jems Optical, eye care and contact lens clinic" loading="lazy" /></span>
        <address>
          {shop.address.building}<br />{shop.address.road}, {shop.address.landmark}<br />{shop.address.town}
        </address>
        <ul>
          {shop.phones.map(p => <li key={p.tel}><a href={`tel:${p.tel}`}>{p.label}</a></li>)}
          <li><a href={`mailto:${shop.email}`}>{shop.email}</a></li>
        </ul>
        <ul>
          <li><Link viewTransition to="/frames">Frames</Link></li>
          <li><Link viewTransition to="/eye-tests">Eye tests</Link></li>
          <li><Link viewTransition to="/lenses">Lenses</Link></li>
          <li><Link viewTransition to="/visit">Visit</Link></li>
        </ul>
        <ul>
          {shop.social.map(s => <li key={s.href}><a href={s.href} target="_blank" rel="noreferrer">{s.label}</a></li>)}
        </ul>
      </div>
    </footer>
  )
}
