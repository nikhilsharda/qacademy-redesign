import { IMG } from '../lib/images'
import { Link } from 'react-router-dom'
import { LinkedinLogo, FacebookLogo } from '@phosphor-icons/react'
import { Container } from './ui'
import { CONTACT } from '../data/site'
import { CIRO_LABEL } from '../data/ciro'
import { TRACKS } from '../data/tracks'
import { STUDENT_LOGIN } from '../lib/lms'

const YEAR = new Date().getFullYear()

const cols = [
  {
    heading: 'Q Academy',
    links: [
      { label: 'About us', to: '/about-us' },
      { label: 'Our instructors', to: '/instructors' },
      { label: 'Life at Q Academy', to: '/life-at-qacademy' },
      { label: 'Careers', to: '/careers' },
      { label: 'Blog', to: '/blog' },
      { label: 'Contact us', to: '/contact-us' },
      { label: 'How to enrol', to: '/how-to-enrol' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Student log in', to: STUDENT_LOGIN },
    ],
  },
  {
    heading: 'Career tracks',
    links: [{ label: 'New to tech? Start here', to: '/start-here' }, ...TRACKS.map((t) => ({ label: t.name, to: `/career-tracks/${t.slug}` }))],
  },
  {
    heading: 'Training for',
    links: [
      { label: 'Individuals', to: '/for-individuals' },
      { label: 'Employers and government', to: '/for-corporate' },
      { label: 'Universities and colleges', to: '/for-universities-colleges' },
      { label: 'Finance professionals', to: '/ciro' },
    ],
  },
  {
    heading: 'Finance & CIRO',
    links: [
      { label: `${CIRO_LABEL} courses`, to: '/ciro' },
      { label: 'Retail Banking path', to: '/ciro#retail-banking' },
      { label: 'Financial Planning and Insurance path', to: '/ciro#planning' },
      { label: 'Course finder', to: '/ciro#finder' },
      { label: 'For firms and branches', to: '/ciro#firms' },
    ],
  },
  {
    heading: 'Work with us',
    links: [
      { label: 'Become an instructor', to: '/become-an-instructor' },
      { label: 'Become a partner', to: '/become-a-partner' },
      { label: 'Become an affiliate', to: '/become-an-affiliate' },
    ],
  },
  {
    heading: 'Policies',
    links: [
      { label: 'Terms and conditions', to: '/terms-and-conditions' },
      { label: 'Privacy policy', to: '/privacy-policy' },
      { label: 'Cancellations and refunds', to: '/cancellations-refund' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-12 py-16 xl:grid-cols-[1fr_2.4fr]">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <img src={IMG.logo} alt="" width={44} height={33} className="h-9 w-auto" />
            <span className="text-lg font-semibold tracking-tight">Q Academy</span>
          </Link>
          <p className="mt-5 max-w-sm leading-relaxed text-ink-2">
            Professional training for individuals, employers and financial services teams. Live and self-paced courses, incorporated in British Columbia in 2015.
          </p>
          <address className="mt-6 not-italic leading-relaxed text-ink-2">
            <span className="font-medium text-ink">Q Academy Ltd., corporate office</span>
            <br />
            {CONTACT.office.join(', ')}
          </address>
          <div className="mt-6 flex gap-2">
            <a href={CONTACT.social.linkedin} aria-label="Q Academy on LinkedIn" className="flex size-11 items-center justify-center rounded-full border border-line text-ink-2 hover:text-ink">
              <LinkedinLogo size={20} />
            </a>
            <a href={CONTACT.social.facebook} aria-label="Q Academy on Facebook" className="flex size-11 items-center justify-center rounded-full border border-line text-ink-2 hover:text-ink">
              <FacebookLogo size={20} />
            </a>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 xl:grid-cols-6">
          {cols.map((c) => (
            <div key={c.heading}>
              <p className="text-sm font-semibold">{c.heading}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    {l.to.startsWith('http') ? (
                      <a href={l.to} className="text-[15px] text-ink-2 hover:text-accent-text">
                        {l.label}
                      </a>
                    ) : (
                      <Link to={l.to} className="text-[15px] text-ink-2 hover:text-accent-text">
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
      <Container className="flex flex-col gap-2 border-t border-line py-6 text-sm text-muted sm:flex-row sm:justify-between">
        <p>© {YEAR} Q Academy Ltd. All rights reserved.</p>
        <p>Prices in Canadian dollars, before tax.</p>
      </Container>
      <Container className="pb-8 text-xs leading-relaxed text-muted">
        <p className="max-w-[110ch]">
          Microsoft, Azure and AWS are trademarks of their respective owners, as are CompTIA, ISC2, EC-Council and the other product and certification names on this website. Q Academy is not affiliated with or endorsed by Microsoft, Amazon Web Services or those other owners.
        </p>
      </Container>
    </footer>
  )
}
