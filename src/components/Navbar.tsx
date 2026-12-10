import { IMG } from '../lib/images'
// Adapted from the 21st.dev "Mega Menu Navbar" (anelkabag/navbar2):
// same animated shared dropdown and mobile slide-down, rebuilt for react-router,
// Phosphor icons, Q Academy content and the site's design tokens.
import { useEffect, useMemo, useRef, useState } from 'react'
import CiroTicker from './CiroTicker'
import AuthModal from './AuthModal'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { CaretDown, List, X, ArrowRight, MagnifyingGlass, SignIn, SignOut, ShoppingCart } from '@phosphor-icons/react'
import { useCart } from '../lib/cart'
import { useCatalog, type Category } from '../lib/catalog'
import { getCurrentUser, logout, type AuthUser } from '../lib/auth'
import { STUDENT_LOGIN } from '../lib/lms'
import { TRACKS } from '../data/tracks'
import { CIRO_LABEL } from '../data/ciro'

type MegaLink = { label: string; to: string; note?: string }
type Mega = { columns: { heading: string; links: MegaLink[] }[]; image: { src: string; alt: string; caption: string; to: string } }

function buildMenus(CATALOG: Category[]): Record<string, Mega> {
const half = Math.ceil(CATALOG.length / 2)
const subjectLinks = CATALOG.map((c) => ({ label: c.category, to: `/courses/subject/${c.slug}` }))

return {
  'Finance & CIRO': {
    columns: [
      {
        heading: 'Learning paths',
        links: [
          { label: 'Retail Banking', to: '/ciro#retail-banking' },
          { label: 'Financial Planning and Insurance', to: '/ciro#planning' },
          { label: `All ${CIRO_LABEL} courses`, to: '/ciro' },
        ],
      },
      {
        heading: 'Tools and teams',
        links: [
          { label: 'Course finder', to: '/ciro#finder' },
          { label: 'For firms and branches', to: '/ciro#firms' },
          { label: 'More banking and finance courses', to: '/courses/subject/finance' },
        ],
      },
    ],
    image: { src: IMG.finance, alt: 'An advisor reviewing a financial plan with a colleague', caption: `${CIRO_LABEL} courses`, to: '/ciro' },
  },
  'Career tracks': {
    columns: [
      {
        heading: 'Tracks',
        links: [...TRACKS.map((t) => ({ label: t.name, to: `/career-tracks/${t.slug}`, note: t.tagline })), { label: 'Compare all tracks', to: '/career-tracks' }],
      },
      {
        heading: 'Getting started',
        links: [
          { label: 'New to tech? Start here', to: '/start-here' },
          { label: 'How to enrol', to: '/how-to-enrol' },
          { label: 'FAQ', to: '/faq' },
        ],
      },
    ],
    image: { src: IMG.learner, alt: 'A learner studying online', caption: 'New to tech? Start here', to: '/start-here' },
  },
  Courses: {
    columns: [
      { heading: 'Subject areas', links: subjectLinks.slice(0, half) },
      { heading: ' ', links: subjectLinks.slice(half) },
      {
        heading: 'Prepares for exams from',
        links: [
          ...(['Microsoft', 'AWS', 'CompTIA', 'EC-Council', '(ISC)²'] as const).map((b) => ({ label: b, to: `/courses?body=${encodeURIComponent(b)}` })),
        ],
      },
    ],
    image: { src: IMG.it, alt: 'A learner working through a coding exercise', caption: 'Browse all courses', to: '/courses' },
  },
  'Who we train': {
    columns: [
      {
        heading: 'Audiences',
        links: [
          { label: 'Individuals', to: '/for-individuals' },
          { label: 'Employers and government', to: '/for-corporate' },
          { label: 'Universities and colleges', to: '/for-universities-colleges' },
          { label: 'Finance professionals', to: '/finance' },
        ],
      },
      {
        heading: 'Ways to learn',
        links: [
          { label: 'Self-paced courses', to: '/courses?collection=Self%20Paced' },
          { label: 'Career tracks', to: '/career-tracks' },
          { label: `${CIRO_LABEL} courses`, to: '/ciro' },
          { label: 'Self-paced or live online', to: '/for-corporate#formats' },
        ],
      },
    ],
    image: { src: IMG.hero, alt: 'An instructor leading a small group session', caption: 'Live training for teams across Canada', to: '/for-corporate' },
  },
  About: {
    columns: [
      {
        heading: 'Company',
        links: [
          { label: 'About us', to: '/about-us' },
          { label: 'Our instructors', to: '/instructors' },
          { label: 'Life at Q Academy', to: '/life-at-qacademy' },
          { label: 'How to enrol', to: '/how-to-enrol' },
          { label: 'FAQ', to: '/faq' },
        ],
      },
      {
        heading: 'Resources',
        links: [
                  { label: 'Become an instructor', to: '/become-an-instructor' },
          { label: 'Become a partner', to: '/become-a-partner' },
          { label: 'Contact us', to: '/contact-us' },
        ],
      },
    ],
    image: { src: '/media/site/life-at-qacademy-hero-team.jpg', alt: 'The Q Academy team', caption: 'Good questions built this place', to: '/life-at-qacademy' },
  },
}
}

const NAV = [
  { label: 'Career tracks', menu: true },
  { label: 'Courses', menu: true },
  { label: 'Finance & CIRO', menu: true },
  { label: 'Who we train', menu: true },
  { label: 'About', menu: true },
  { label: 'Contact', to: '/contact-us' },
] as const

export default function Navbar() {
  const [open, setOpen] = useState<string | null>(null)
  const [mobile, setMobile] = useState(false)
  const [authOpen, setAuthOpen] = useState(false)
  const [authUser, setAuthUser] = useState<AuthUser | null>(null)
  const [authError, setAuthError] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const authCheckVersion = useRef(0)
  const location = useLocation()
  const reduce = useReducedMotion()
  // Mouse: menus open on hover, with short delays so crossing the bar does not flicker. Touch and keyboard: tap,
  // Enter or Space toggles.
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pointer = useRef('')
  const hover = (label: string | null, delay: number) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(label), delay)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  const ease = [0.22, 1, 0.36, 1] as const

  const routeKey = `${location.pathname}${location.hash}`
  const [prevRoute, setPrevRoute] = useState(routeKey)
  if (prevRoute !== routeKey) {
    setPrevRoute(routeKey)
    setOpen(null)
    setMobile(false)
  }

  useEffect(() => {
    let active = true
    const version = authCheckVersion.current
    getCurrentUser()
      .then((user) => {
        if (active && authCheckVersion.current === version) {
          setAuthUser(user)
          setAuthError(null)
        }
      })
      .catch((error: unknown) => {
        if (active && authCheckVersion.current === version) {
          setAuthError(error instanceof Error ? error.message : 'Could not check your LMS account.')
        }
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!open && !mobile) return
    const closeAll = () => {
      setOpen(null)
      setMobile(false)
    }
    const onDown = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && closeAll()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeAll()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open, mobile])

  const { CATALOG } = useCatalog()
  const MENUS = useMemo(() => buildMenus(CATALOG), [CATALOG])
  const active = open ? MENUS[open] : null
  const showAuth = () => {
    setOpen(null)
    setMobile(false)
    setAuthOpen(true)
  }

  async function signOut() {
    authCheckVersion.current++
    try {
      await logout()
      setAuthUser(null)
      setAuthError(null)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Could not sign out of your LMS account.')
      setOpen(null)
      setMobile(false)
      setAuthOpen(true)
    }
  }

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-4">
      <div ref={ref} className="mx-auto w-full max-w-7xl">
        <motion.div
          layout={!reduce}
          transition={{ duration: 0.35, ease }}
          className="soft-shadow overflow-hidden rounded-2xl border border-line bg-surface/95 backdrop-blur-md"
          onPointerEnter={(e) => e.pointerType === 'mouse' && clearTimeout(timer.current)}
          onPointerLeave={(e) => e.pointerType === 'mouse' && !mobile && hover(null, 250)}
        >
          <div className="flex h-16 items-center justify-between gap-2 px-4 sm:px-5">
            <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Q Academy home">
              <img src={IMG.logo} alt="" width={44} height={33} className="h-8 w-auto" />
              <span className="text-[17px] font-semibold tracking-tight max-[359px]:sr-only">Q Academy</span>
            </Link>

            <nav className="hidden shrink-0 items-center xl:flex" aria-label="Main">
              {NAV.map((item) =>
                'menu' in item ? (
                  <button
                    key={item.label}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && hover(item.label, open ? 60 : 120)}
                    onPointerDown={(e) => (pointer.current = e.pointerType)}
                    onKeyDown={() => (pointer.current = 'key')}
                    onClick={() => {
                      clearTimeout(timer.current)
                      setOpen((c) => (c === item.label && pointer.current !== 'mouse' ? null : item.label))
                    }}
                    aria-expanded={open === item.label}
                    aria-controls={`nav-menu-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                    className={`flex min-h-11 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-[15px] font-medium transition-colors ${
                      open === item.label ? 'bg-surface-2 text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
                    }`}
                  >
                    {item.label}
                    <CaretDown size={14} weight="bold" className={`transition-transform duration-300 ${open === item.label ? 'rotate-180' : ''}`} />
                  </button>
                ) : (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && hover(null, 120)}
                    className={({ isActive }) =>
                      `flex min-h-11 items-center whitespace-nowrap rounded-full px-2.5 text-[15px] font-medium transition-colors ${
                        isActive ? 'text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ),
              )}
            </nav>

            <div className="hidden shrink-0 items-center gap-1 xl:flex">
              <Link to="/courses?search=1" aria-label="Search courses" className="flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink">
                <MagnifyingGlass size={20} />
              </Link>
              <CartLink />
              {authUser ? (
                <div className="flex items-center gap-1">
                  <a href={STUDENT_LOGIN} title="Open your student account" className="flex min-h-11 max-w-32 items-center gap-1.5 truncate rounded-full px-2 text-[15px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink">
                    <span className="truncate">{authUser.displayName}</span>
                  </a>
                  <button type="button" onClick={signOut} aria-label="Sign out" title="Sign out" className="flex size-10 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink">
                    <SignOut size={18} />
                  </button>
                </div>
              ) : (
                <button type="button" onClick={showAuth} aria-label="Student log in" title="Sign in to your student account" className="flex min-h-11 min-w-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-[15px] font-medium text-ink-2 hover:bg-surface-2 hover:text-ink">
                  <SignIn size={20} />
                </button>
              )}
              <Link to="/courses" className="flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-accent px-5 text-[15px] font-semibold text-on-accent transition-colors hover:bg-accent-hover active:scale-[0.98]">
                Browse courses
              </Link>
            </div>

            <div className="flex items-center xl:hidden">
            <CartLink />
            <Link to="/courses?search=1" aria-label="Search courses" className="flex size-11 items-center justify-center rounded-full text-ink">
              <MagnifyingGlass size={22} />
            </Link>
            <button
              onClick={() => setMobile((v) => !v)}
              className="flex size-11 items-center justify-center rounded-full text-ink"
              aria-label={mobile ? 'Close menu' : 'Open menu'}
              aria-expanded={mobile}
            >
              {mobile ? <X size={24} /> : <List size={24} />}
            </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {active && (
              <motion.div
                id={`nav-menu-${open!.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                key={open}
                initial={reduce ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.35, ease }}
                className="hidden overflow-hidden xl:block"
              >
                <div className={`grid gap-10 border-t border-line px-6 py-7 ${active.columns.length === 3 ? 'grid-cols-[1fr_1fr_0.8fr_16rem]' : 'grid-cols-[1fr_1fr_18rem]'}`}>
                  {active.columns.map((col, i) => (
                    <div key={i}>
                      <p className="mb-3 text-sm text-muted">{col.heading}</p>
                      <ul className="flex flex-col">
                        {col.links.map((l) => (
                          <li key={l.label}>
                            <Link to={l.to} className="group flex items-baseline justify-between gap-3 rounded-lg py-1.5 text-[15px] font-medium text-ink hover:text-accent-text">
                              {l.label}
                              {l.note && <span className="text-sm tabular-nums text-muted">{l.note}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                  <Link to={active.image.to} className="group relative flex h-60 flex-col justify-end overflow-hidden rounded-2xl">
                    <img src={active.image.src} alt={active.image.alt} className="absolute inset-0 size-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div className="relative bg-gradient-to-t from-[#06121f]/85 to-transparent p-4 pt-12">
                      <p className="flex items-center gap-2 text-sm font-medium text-white">
                        {active.image.caption} <ArrowRight size={14} weight="bold" />
                      </p>
                    </div>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {mobile && (
              <motion.div
                initial={reduce ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                transition={{ duration: 0.3, ease }}
                className="max-h-[calc(100dvh-6rem)] overflow-y-auto border-t border-line xl:hidden"
              >
                <div className="flex flex-col gap-1 p-4">
                  {NAV.map((item) =>
                    'menu' in item ? (
                      <div key={item.label}>
                        <button
                          onClick={() => setOpen((c) => (c === item.label ? null : item.label))}
                          aria-expanded={open === item.label}
                    aria-controls={`nav-menu-${item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                          className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-base font-medium"
                        >
                          {item.label}
                          <CaretDown size={16} className={`transition-transform ${open === item.label ? 'rotate-180' : ''}`} />
                        </button>
                        {open === item.label && (
                          <div className="ml-3 flex flex-col border-l border-line pl-3">
                            {MENUS[item.label].columns.flatMap((c) => c.links).map((l) => (
                              <Link key={l.label} to={l.to} className="flex min-h-10 items-center text-[15px] text-ink-2">
                                {l.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <Link key={item.label} to={item.to} className="flex min-h-11 items-center rounded-xl px-3 text-base font-medium">
                        {item.label}
                      </Link>
                    ),
                  )}
                  <div className="mt-3 grid gap-2 border-t border-line pt-4">
                    <Link to="/courses" className="flex min-h-11 items-center justify-center rounded-full bg-accent font-semibold text-on-accent">
                      Browse courses
                    </Link>
                    <Link to="/contact-us" className="flex min-h-11 items-center justify-center rounded-full border border-line font-semibold">
                      Talk to an advisor
                    </Link>
                    {authUser ? (
                      <>
                        <a href={STUDENT_LOGIN} className="flex min-h-11 items-center justify-center gap-2 rounded-full font-semibold text-accent-text">
                          {authUser.displayName}
                        </a>
                        <button type="button" onClick={signOut} className="flex min-h-11 items-center justify-center gap-2 rounded-full font-semibold text-accent-text">
                          <SignOut size={18} /> Sign out
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={showAuth} className="flex min-h-11 items-center justify-center gap-2 rounded-full font-semibold text-accent-text">
                        <SignIn size={18} /> Student log in
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
        <CiroTicker />
      </div>
    </header>
    {authOpen && (
      <AuthModal
        apiError={authError}
        onClose={() => setAuthOpen(false)}
        onAuthenticated={(user) => {
          authCheckVersion.current++
          setAuthUser(user)
          setAuthError(null)
          window.location.assign(STUDENT_LOGIN)
        }}
      />
    )}
    </>
  )
}

/** Cart icon with a count badge; hidden until something is in the cart. */
function CartLink() {
  const { items } = useCart()
  if (!items.length) return null
  return (
    <Link to="/cart" aria-label={`Cart, ${items.length} ${items.length === 1 ? 'course' : 'courses'}`} title="Your cart" className="relative flex size-11 items-center justify-center rounded-full text-ink-2 hover:bg-surface-2 hover:text-ink">
      <ShoppingCart size={21} />
      <span className="absolute right-1 top-1 flex min-w-[1.15rem] items-center justify-center rounded-full bg-accent px-1 text-[11px] font-semibold leading-[1.15rem] text-on-accent tabular-nums">{items.length}</span>
    </Link>
  )
}
