import { useSearchParams } from 'react-router-dom'
import { Phone, EnvelopeSimple, MapPin } from '@phosphor-icons/react'
import { Container, PageHeader } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'
import { CONTACT } from '../data/site'
import { useMeta } from '../lib/meta'

export default function Contact() {
  useMeta('Contact Us', 'Talk to a Q Academy advisor about courses, team training and partnerships.')
  const [params] = useSearchParams()
  const course = params.get('course') ?? ''
  const program = params.get('program') ?? ''

  return (
    <>
      <PageHeader
        eyebrow="Contact us"
        title="We’re here to help"
        intro="To ask about a course, enrolment or team training, contact us directly or fill out the form. We reply within one business day (Pacific Time)."
      />
      <Container className="grid gap-12 py-16 lg:grid-cols-[1fr_22rem]">
        <div>
          <EnquiryForm course={course} defaultProgram={program.slice(0, 80)} />
        </div>
        <aside className="space-y-8">
          <div>
            <h2 className="text-sm font-semibold text-muted">Students and general enquiries</h2>
            <p className="mt-3 text-ink-2">Courses, enrolment, payments and access to your course.</p>
            <ul className="mt-4 space-y-2">
              <li>
                <a href={`mailto:${CONTACT.general.email}`} className="flex min-h-11 items-center gap-3 text-accent-text hover:underline">
                  <EnvelopeSimple size={20} /> {CONTACT.general.email}
                </a>
              </li>
              {CONTACT.general.phone && (
                <li>
                  <a href={CONTACT.general.phone.href} className="flex min-h-11 items-center gap-3 text-accent-text hover:underline">
                    <Phone size={20} /> {CONTACT.general.phone.label}
                  </a>
                </li>
              )}
            </ul>
          </div>
          <div className="border-t border-line pt-8">
            <h2 className="text-sm font-semibold text-muted">Partnerships and group training</h2>
            <p className="mt-3 text-ink-2">Employer, government, college and partnership enquiries.</p>
            <ul className="mt-4 space-y-2">
              <li>
                <a href={`mailto:${CONTACT.partnerships.email}`} className="flex min-h-11 items-center gap-3 text-accent-text hover:underline">
                  <EnvelopeSimple size={20} /> {CONTACT.partnerships.email}
                </a>
              </li>
            </ul>
          </div>
          <div className="border-t border-line pt-8">
            <h2 className="text-sm font-semibold text-muted">Q Academy Ltd., corporate office</h2>
            <p className="mt-3 flex gap-3 leading-relaxed text-ink-2">
              <MapPin size={20} className="mt-0.5 shrink-0 text-ink" />
              <span>{CONTACT.office.map((l) => (<span key={l} className="block">{l}</span>))}</span>
            </p>
          </div>
        </aside>
      </Container>
    </>
  )
}
