import { Link } from 'react-router-dom'
import { shop } from '../data/shop'
import { goTo } from '../lib/goTo'
import { usePage } from '../lib/usePage'
import { Ask } from '../components/Ask'
import { FocusPhoto } from '../components/FocusPhoto'
import { FocusTitle } from '../components/FocusTitle'
import { Hours } from '../components/Hours'
import { Prescription } from '../components/Prescription'
import { Phone } from '../components/Icons'
import { asset } from '../lib/asset'

export function EyeTests() {
  usePage('Eye tests', `Eye tests with ${shop.optometrist.name}, ${shop.optometrist.degree}, at Jems Optical in Mankara. Hours, what happens and how to read your prescription.`)
  return (
    <div className="pg">
      <section className="et-top" data-tone="blue">
        <img src={asset('images/shop/slit-lamp.webp')} alt="An eye examination at the slit lamp" fetchPriority="high" />
        <div className="et-text">
          <FocusTitle as="h1" active text="Eye tests" />
          <p className="lead">With {shop.optometrist.name}, {shop.optometrist.degree}, in the testing room at the shop.</p>
          <Hours />
          <div className="actions">
            <a className="btn btn-red" href="#ask" onClick={e => { e.preventDefault(); goTo('ask') }}>Ask for a time</a>
            <a className="btn btn-line" href={`tel:${shop.phones[0].tel}`}><Phone />{shop.phones[0].label}</a>
          </div>
        </div>
      </section>

      <section className="et-when">
        <h2>Time for a test?</h2>
        <div>
          <ul>
            <li>You squint at boards or number plates.</li>
            <li>You hold your phone further away to read it.</li>
            <li>Your head aches after reading or screen work.</li>
            <li>Your glasses do not feel right any more.</li>
          </ul>
          <p>Sudden loss of sight, eye pain or an injury needs an eye doctor straight away.</p>
        </div>
      </section>

      <section className="et-way">
        <h2>From test to glasses</h2>
        <ol>
          <li>
            <FocusPhoto src={asset('images/shop/reading.webp')} alt="The screen of the machine that measures the eye" position="28% 50%" />
            <h3>We examine your eyes</h3>
            <p>Tests to assess how well you see. Bring the glasses and any prescription you have now.</p>
          </li>
          <li>
            <div className="et-slip" aria-hidden="true"><b>Prescription</b><span>Right eye<i>-2.00</i><i>-0.75</i><i>90</i></span><span>Left eye<i>-2.25</i><i>-0.25</i><i>180</i></span></div>
            <h3>You get your numbers</h3>
            <p>A prescription for glasses or for contact lenses, with the exact values for each eye.</p>
          </li>
          <li>
            <FocusPhoto src={asset('images/shop/inside.webp')} alt="Walls of frames inside the shop" position="78% 50%" />
            <h3>We cut and fit the lenses</h3>
            <p>Choose a <Link viewTransition to="/frames">frame</Link> and a <Link viewTransition to="/lenses">lens type</Link>. We cut the lenses and fit them in it.</p>
          </li>
        </ol>
      </section>

      <section className="et-rx">
        <div className="et-rx-head"><h2>Read your prescription</h2><p>Tap a column to see what it puts right.</p></div>
        <Prescription />
      </section>
      <Ask map={false} />
    </div>
  )
}
