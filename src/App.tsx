import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'

const HomePage = lazy(() => import('./pages/HomePage').then(module => ({ default: module.HomePage })))
const CAENPage = lazy(() => import('./pages/CAENPage').then(module => ({ default: module.CAENPage })))
const SirutaPage = lazy(() => import('./pages/SirutaPage').then(module => ({ default: module.SirutaPage })))
const SchimbPage = lazy(() => import('./pages/SchimbPage').then(module => ({ default: module.SchimbPage })))
const ZileLiberePage = lazy(() => import('./pages/ZileLiberePage').then(module => ({ default: module.ZileLiberePage })))
const DocsPage = lazy(() => import('./pages/DocsPage').then(module => ({ default: module.DocsPage })))
const AboutPage = lazy(() => import('./pages/AboutPage').then(module => ({ default: module.AboutPage })))
const AboutEnglishPage = lazy(() => import('./pages/AboutEnglishPage').then(module => ({ default: module.AboutEnglishPage })))
const FirmePage = lazy(() => import('./pages/FirmePage').then(module => ({ default: module.FirmePage })))
const FirmaDetailPage = lazy(() => import('./pages/FirmaDetailPage').then(module => ({ default: module.FirmaDetailPage })))
const DateFinanciarePage = lazy(() => import('./pages/DateFinanciarePage').then(module => ({ default: module.DateFinanciarePage })))
const ConversieCAENPage = lazy(() => import('./pages/ConversieCAENPage').then(module => ({ default: module.ConversieCAENPage })))
const CoduriPostalePage = lazy(() => import('./pages/CoduriPostalePage').then(module => ({ default: module.CoduriPostalePage })))

const PAGE_TITLES: Record<string, string> = {
  '/': 'Date Deschise',
  '/caen': 'Coduri CAEN Rev. 3',
  '/siruta': 'Coduri SIRUTA',
  '/schimb': 'Curs Valutar BNR',
  '/coduri-postale': 'Coduri Poștale',
  '/zile-libere': 'Zile Libere & Idei de Concediu',
  '/firme': 'Căutare Firme',
  '/date-financiare': 'Date Financiare Firme',
  '/conversie-caen': 'Conversie CAEN Rev. 2 – Rev. 3',
  '/documentatie': 'Documentație API',
  '/despre': 'Despre proiect',
  '/about-english': 'About / English',
}

function PageTitleUpdater() {
  const location = useLocation()
  useEffect(() => {
    const title = PAGE_TITLES[location.pathname] || PAGE_TITLES['/']
    document.title = title
  }, [location.pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <PageTitleUpdater />
      <div className="flex min-h-screen flex-col bg-gray-50">
        <Navbar />
        <div className="flex-1">
          <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-10 text-sm text-gray-600" role="status">Se încarcă pagina…</div>}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/caen" element={<CAENPage />} />
              <Route path="/siruta" element={<SirutaPage />} />
              <Route path="/schimb" element={<SchimbPage />} />
              <Route path="/coduri-postale" element={<CoduriPostalePage />} />
              <Route path="/zile-libere" element={<ZileLiberePage />} />
              <Route path="/firme" element={<FirmePage />} />
              <Route path="/firme/:cui" element={<FirmaDetailPage />} />
              <Route path="/date-financiare" element={<DateFinanciarePage />} />
              <Route path="/conversie-caen" element={<ConversieCAENPage />} />
              <Route path="/documentatie" element={<DocsPage />} />
              <Route path="/despre" element={<AboutPage />} />
              <Route path="/about-english" element={<AboutEnglishPage />} />
            </Routes>
          </Suspense>
        </div>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
