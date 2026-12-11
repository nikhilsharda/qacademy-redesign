import { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter, Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router-dom'
import './index.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import AskQ from './components/AskQ'
import ConsentBanner from './components/ConsentBanner'
import { startAnalytics, startClickTracking, trackPageView } from './lib/analytics'
import Home from './pages/Home'
import { CIRO_COURSES } from './data/ciro'
import { ciroPath, getCatalog, startLiveCatalog } from './lib/catalog'
import { setNameLookup, setSlugLookup } from './lib/cart'
import { startLiveBlog } from './lib/blog'
import { PRIVACY, REFUND, TERMS } from './data/legal'

// Every page except Home loads on demand to keep the first load small.
const Courses = lazy(() => import('./pages/Courses'))
const Subject = lazy(() => import('./pages/Subject'))
const Course = lazy(() => import('./pages/Course'))
const Ciro = lazy(() => import('./pages/Ciro'))
const Corporate = lazy(() => import('./pages/Corporate'))
const Audience = lazy(() => import('./pages/Audience'))
const About = lazy(() => import('./pages/About'))
const Instructors = lazy(() => import('./pages/Instructors'))
const Life = lazy(() => import('./pages/Life'))
const Careers = lazy(() => import('./pages/Careers'))
const CareerRoleRedirect = lazy(() => import('./pages/Careers').then((m) => ({ default: m.CareerRoleRedirect })))
const Blog = lazy(() => import('./pages/Blog'))
const BlogPost = lazy(() => import('./pages/BlogPost'))
const Contact = lazy(() => import('./pages/Contact'))
const WorkWithUs = lazy(() => import('./pages/WorkWithUs'))
const Tracks = lazy(() => import('./pages/Tracks'))
const TrackPage = lazy(() => import('./pages/Tracks').then((m) => ({ default: m.TrackPage })))
const StartHere = lazy(() => import('./pages/Tracks').then((m) => ({ default: m.StartHere })))
const Legal = lazy(() => import('./pages/Legal'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Cart = lazy(() => import('./pages/Cart'))
const CheckoutPage = lazy(() => import('./pages/Cart').then((m) => ({ default: m.CheckoutPage })))
const Faq = lazy(() => import('./pages/Help'))
const HowToEnrol = lazy(() => import('./pages/Help').then((m) => ({ default: m.HowToEnrol })))
const CheckoutSuccess = lazy(() => import('./pages/Cart').then((m) => ({ default: m.CheckoutSuccess })))
const CheckoutFailed = lazy(() => import('./pages/Cart').then((m) => ({ default: m.CheckoutFailed })))

// Careers went live again on 11 Dec 2026 with the role list from qacademy-careers/roles.js. Set to false, and remove
// the footer and Life page links, the sitemap entry and the vercel.json /careers/:slug rewrite, to hide it.
const CAREERS_LIVE = true

// The artifact preview runs in a sandboxed frame where path URLs do not exist, so it routes in memory.
const Router = import.meta.env.MODE === 'artifact' ? MemoryRouter : BrowserRouter

function Layout() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo(0, 0)
    else requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView())
  }, [pathname, hash])
  // Page views after the page has set its title.
  useEffect(() => {
    let done = false
    const fire = () => {
      if (done) return
      done = true
      obs?.disconnect()
      clearTimeout(fallback)
      trackPageView()
    }
    const titleEl = document.querySelector('title')
    const obs = titleEl ? new MutationObserver(() => requestAnimationFrame(fire)) : null
    obs?.observe(titleEl!, { childList: true, characterData: true, subtree: true })
    const fallback = setTimeout(fire, 1500)
    return () => {
      done = true
      obs?.disconnect()
      clearTimeout(fallback)
    }
  }, [pathname])
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-on-accent">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Suspense fallback={<div className="min-h-[80dvh]" aria-busy="true" />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <AskQ />
      <ConsentBanner />
    </>
  )
}

/** Old /finance/:slug outline URLs now live on the course page. */
function CiroRedirect() {
  const { slug = '' } = useParams()
  const c = CIRO_COURSES.find((x) => x.slug === slug)
  return <Navigate to={c ? ciroPath(c, getCatalog().COURSES) : '/ciro'} replace />
}

// Live LMS data replaces the bundled snapshot as soon as it arrives.
startLiveCatalog()
setSlugLookup((id) => getCatalog().COURSES.find((c) => c.productId === id)?.slug)
setNameLookup((id) => getCatalog().COURSES.find((c) => c.productId === id)?.name)
startLiveBlog()
startAnalytics()
startClickTracking()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="courses" element={<Courses />} />
          <Route path="courses/view/all" element={<Navigate to="/courses" replace />} />
          <Route path="courses/subject/:subject" element={<Subject />} />
          <Route path="courses/:slug" element={<Course />} />
          <Route path="ciro" element={<Ciro />} />
          <Route path="finance" element={<Navigate to="/ciro" replace />} />
          <Route path="finance/:slug" element={<CiroRedirect />} />
          <Route path="for-corporate" element={<Corporate />} />
          <Route path="for-individuals" element={<Audience kind="individuals" />} />
          <Route path="for-universities-colleges" element={<Audience kind="universities" />} />
          <Route path="about-us" element={<About />} />
          <Route path="instructors" element={<Instructors />} />
          <Route path="life-at-qacademy" element={<Life />} />
          {CAREERS_LIVE && <Route path="careers" element={<Careers />} />}
          {CAREERS_LIVE && <Route path="careers/:slug" element={<CareerRoleRedirect />} />}
          <Route path="career-tracks" element={<Tracks />} />
          <Route path="career-tracks/:slug" element={<TrackPage />} />
          <Route path="start-here" element={<StartHere />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<BlogPost />} />
          <Route path="contact-us" element={<Contact />} />
          <Route path="become-an-instructor" element={<WorkWithUs kind="instructor" />} />
          <Route path="become-a-partner" element={<WorkWithUs kind="partner" />} />
          <Route path="become-an-affiliate" element={<WorkWithUs kind="affiliate" />} />
          <Route path="terms-and-conditions" element={<Legal doc={TERMS} />} />
          <Route path="privacy-policy" element={<Legal doc={PRIVACY} />} />
          <Route path="cancellations-refund" element={<Legal doc={REFUND} />} />
          <Route path="faq" element={<Faq />} />
          <Route path="how-to-enrol" element={<HowToEnrol />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="checkout-success" element={<CheckoutSuccess />} />
          <Route path="checkout-failed" element={<CheckoutFailed />} />
          <Route path="success_message" element={<CheckoutSuccess />} />
          <Route path="failed_message" element={<CheckoutFailed />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Router>
  </StrictMode>,
)
