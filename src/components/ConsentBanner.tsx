import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getConsent, setConsent } from '../lib/analytics'

/** Cookie notice: analytics tags load only after "Accept". The choice is remembered in this browser. */
export default function ConsentBanner() {
  const [show, setShow] = useState(false)
  useEffect(() => setShow(getConsent() === null), [])
  if (!show) return null
  const choose = (v: 'granted' | 'denied') => {
    setConsent(v)
    setShow(false)
  }
  return (
    <div
      role="region"
      aria-label="Cookie notice"
      data-noprerender
      className="soft-shadow fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-line bg-surface p-4 sm:left-4 sm:right-auto sm:max-w-md sm:p-5"
    >
      <p className="text-[15px] leading-relaxed text-ink-2">
        We use analytics cookies to understand how visitors use this site and improve it. See our{' '}
        <Link to="/privacy-policy" className="text-accent-text underline underline-offset-4">privacy policy</Link>.
      </p>
      <div className="mt-4 flex gap-2">
        <button onClick={() => choose('granted')} className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-[15px] font-semibold text-on-accent hover:bg-accent-hover">
          Accept
        </button>
        <button onClick={() => choose('denied')} className="inline-flex min-h-11 items-center rounded-full border border-line px-5 text-[15px] font-semibold text-ink hover:bg-surface-2">
          Decline
        </button>
      </div>
    </div>
  )
}
