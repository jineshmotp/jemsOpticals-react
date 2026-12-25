import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom'
import '@fontsource-variable/hepta-slab'
import '@fontsource-variable/instrument-sans'
import './styles/base.css'
import './styles/stage.css'
import './styles/sections.css'
import './styles/frames.css'
import './styles/pages.css'
import { Header } from './components/Header'
import { PhoneBar } from './components/PhoneBar'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { Frames } from './pages/Frames'
import { EyeTests } from './pages/EyeTests'
import { Lenses } from './pages/Lenses'
import { Visit } from './pages/Visit'
import { NotFound } from './pages/NotFound'

// The next page opens like a lens from the place that was pressed (see pages.css).
addEventListener('click', e => {
  const s = document.documentElement.style
  s.setProperty('--vx', `${e.clientX || innerWidth / 2}px`)
  s.setProperty('--vy', `${e.clientY || innerHeight / 2}px`)
}, true)

const Layout = () => (
  <>
    <a className="skip" href="#main">Skip to the page</a>
    <Header />
    <main id="main" tabIndex={-1}><Outlet /></main>
    <Footer />
    <PhoneBar />
  </>
)

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/frames', element: <Frames /> },
      { path: '/eye-tests', element: <EyeTests /> },
      { path: '/lenses', element: <Lenses /> },
      { path: '/visit', element: <Visit /> },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })

createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />)
