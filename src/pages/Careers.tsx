import { useEffect, useRef } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import '../people/people.css'
import CAREERS_HTML from '../people/careers.html?raw'
import OVERLAYS_HTML from '../people/careers-overlays.html?raw'
import { initCommon } from '../people/common'
import { initCareers } from '../people/careers'
import { QA_ROLES } from '../people/roles'
import { useJsonLd, useMeta } from '../lib/meta'

// The Careers page from qacademy-careers, inside the site's header and footer.
export default function Careers() {
  useMeta('Careers', 'Open roles at Q Academy in Vancouver, Calgary and Toronto, across employer partnerships, government funding, training programs and sales operations. Apply in about five minutes.')
  useJsonLd(
    QA_ROLES.map((r) => ({
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: r.title,
      description: `<p>${r.about}</p><ul>${r.do.map((x) => `<li>${x}</li>`).join('')}</ul>`,
      datePosted: r.posted,
      employmentType: r.type.toUpperCase().replace('-', '_'),
      hiringOrganization: { '@type': 'Organization', name: 'Q Academy', sameAs: 'https://qacademy.ca' },
      jobLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: r.location.split(', ')[0], addressRegion: r.location.split(', ')[1], addressCountry: 'CA' } },
      validThrough: new Date(new Date(r.posted).getTime() + 90 * 864e5).toISOString().slice(0, 10),
    })),
  )
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const root = ref.current!
    const ac = new AbortController()
    const title = document.title
    root.innerHTML = `<div class="qa-main">${CAREERS_HTML}</div>`
    // Drawer and application sit in their own fixed host at the end of <body>.
    const overlays = document.createElement('div')
    overlays.className = 'qa-people qa-overlays'
    overlays.innerHTML = OVERLAYS_HTML
    overlays.setAttribute('data-noprerender', '')
    document.body.appendChild(overlays)
    const ctx = initCommon(root, ac.signal, navigate)
    initCareers(root, overlays, ctx, title)
    ctx.observe()
    return () => { ac.abort(); overlays.remove() }
  }, [navigate])

  return <div ref={ref} className="qa-people" />
}

/** Old role URLs (/careers/:slug) open the role on the Careers page. */
export function CareerRoleRedirect() {
  const { slug = '' } = useParams()
  return <Navigate to={`/careers#role=${slug}`} replace />
}
