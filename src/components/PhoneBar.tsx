import { shop, whatsappLink } from '../data/shop'
import { Phone, Pin, WhatsApp } from './Icons'

/** Always within reach of the thumb on small screens. */
export function PhoneBar() {
  return (
    <nav className="phonebar" aria-label="Contact the shop">
      <a href={`tel:${shop.phones[0].tel}`}><Phone />Call</a>
      <a className="phonebar-main" href={whatsappLink('Hello Jems Optical, ')} target="_blank" rel="noreferrer"><WhatsApp />WhatsApp</a>
      <a href={shop.map.directions} target="_blank" rel="noreferrer"><Pin />Directions</a>
    </nav>
  )
}
