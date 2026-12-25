import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/hepta-slab'
import '@fontsource-variable/instrument-sans'
import './styles/base.css'
import './styles/stage.css'
import './styles/sections.css'
import './styles/frames.css'
import { Header } from './components/Header'
import { PhoneBar } from './components/PhoneBar'
import { Footer } from './components/Footer'
import { Home } from './pages/Home'
import { Frames } from './pages/Frames'

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <a className="skip" href="#main">Skip to the page</a>
    <Header />
    <main id="main" tabIndex={-1}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/frames" element={<Frames />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </main>
    <Footer />
    <PhoneBar />
  </BrowserRouter>,
)
