import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { shop } from '../data/shop'
import { goTo } from '../lib/goTo'
import { Menu, Phone } from './Icons'
import { asset } from '../lib/asset'

const links = [
  { to: '/frames', label: 'Frames' },
  { to: '/eye-tests', label: 'Eye tests' },
  { to: '/lenses', label: 'Lenses' },
  { to: '/visit', label: 'Visit' },
]

export function Header() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const close = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', close)
    return () => removeEventListener('keydown', close)
  }, [open])

  const book = (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    if (document.getElementById('ask')) goTo('ask')
    else navigate('/eye-tests#ask', { viewTransition: true })
  }

  return (
    <header className="top" data-open={open || undefined}>
      <Link viewTransition className="top-logo" to="/" onClick={() => pathname === '/' && goTo('hero')} aria-label="Jems Optical, home">
        <img src={asset('images/logo.webp')} width="640" height="225" alt="" />
      </Link>
      <nav id="nav" className="top-nav" aria-label="Main">
        {links.map(l => <NavLink key={l.to} viewTransition to={l.to}>{l.label}</NavLink>)}
      </nav>
      <a className="top-call" href={`tel:${shop.phones[0].tel}`} aria-label={`Call ${shop.phones[0].label}`}><Phone /><span>{shop.phones[0].label}</span></a>
      <a className="btn btn-red top-book" href={asset('eye-tests#ask')} onClick={book}>Book eye test</a>
      <button className="top-menu" type="button" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
        <Menu open={open} /><span className="sr">{open ? 'Close menu' : 'Open menu'}</span>
      </button>
    </header>
  )
}
