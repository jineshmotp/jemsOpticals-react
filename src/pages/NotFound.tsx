import { Link } from 'react-router-dom'
import { usePage } from '../lib/usePage'

export function NotFound() {
  usePage('Page not found', 'This page does not exist.')
  return (
    <div className="nf" data-tone="blue">
      <p className="nf-chart" aria-hidden="true"><span>4</span><span>0 4</span><span>N O T</span><span>F O U N D</span></p>
      <h1>We can't see that page either</h1>
      <p className="lead">The address may have changed.</p>
      <div className="actions">
        <Link viewTransition className="btn btn-red" to="/">Go to the home page</Link>
        <Link viewTransition className="btn btn-line" to="/visit">Contact the shop</Link>
      </div>
    </div>
  )
}
