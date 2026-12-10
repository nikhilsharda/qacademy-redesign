// Analytics: the same Google Tag Manager container and GA4 property that qacademy.ca loads today
// (checked live on the Canadian site). Tags load only after the visitor accepts the cookie notice,
// and only on the production domain, so preview and local traffic never reach the real reports.
// Events go to the dataLayer either way, which is harmless when no tags are loaded.

export const GTM_ID = 'GTM-KDJM9HPB'
export const GA4_ID = 'G-H843X9QYT5'
const PROD_HOSTS = ['qacademy.ca', 'www.qacademy.ca']
const KEY = 'qa-consent'

type Consent = 'granted' | 'denied'
type Win = Window & { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void }
const w = () => window as Win

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'granted' || v === 'denied' ? v : null
  } catch {
    return null
  }
}

let loaded = false
let consentGranted = getConsent() === 'granted'
function load() {
  if (loaded || !PROD_HOSTS.includes(location.hostname)) return
  loaded = true
  const win = w()
  win.dataLayer = win.dataLayer || []
  win.gtag = function gtag() {
    // gtag must push the arguments object itself.
    // eslint-disable-next-line prefer-rest-params
    win.dataLayer!.push(arguments)
  }
  win.gtag('js', new Date())
  // Page views are sent on every route change by trackPageView, not just the first load.
  win.gtag('config', GA4_ID, { send_page_view: false })
  win.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' })
  for (const src of [`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`, `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`]) {
    const s = document.createElement('script')
    s.async = true
    s.src = src
    document.head.appendChild(s)
  }
}

export function setConsent(v: Consent) {
  consentGranted = v === 'granted'
  try {
    localStorage.setItem(KEY, v)
  } catch {
    // Private mode: the choice lasts for this page view only.
  }
  if (v === 'granted') {
    load()
    trackPageView()
  }
}

/** Call once at start-up: loads tags for returning visitors who already accepted. */
export function startAnalytics() {
  if (consentGranted) load()
}

export function track(event: string, params: Record<string, unknown> = {}) {
  if (!consentGranted) return
  const win = w()
  win.dataLayer = win.dataLayer || []
  win.dataLayer.push({ event, ...params })
  if (loaded) win.gtag?.('event', event, params)
}

export function trackPageView() {
  track('page_view', { page_location: location.href, page_path: location.pathname + location.search, page_title: document.title })
}

/** One delegated listener for phone, email, student log in and outbound clicks, plus any element with data-track. */
export function startClickTracking() {
  document.addEventListener('click', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('a, button')
    if (!el) return
    const named = el.dataset.track
    if (named) track(named, { label: el.textContent?.trim().slice(0, 80) })
    const href = el instanceof HTMLAnchorElement ? el.getAttribute('href') ?? '' : ''
    if (href.startsWith('tel:')) track('phone_click', { value: href.slice(4) })
    else if (href.startsWith('mailto:')) track('email_click', { value: href.slice(7) })
    else if (href.includes('learn.qacademy.tech')) track('student_login_click')
    else if (/^https?:/.test(href) && !href.includes(location.host)) track('outbound_click', { url: href })
  })
}
