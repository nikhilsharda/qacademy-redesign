import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CreditCard, Laptop, MagnifyingGlass, Minus, Plus, ShoppingCart, SignIn, EnvelopeSimple, Phone } from '@phosphor-icons/react'
import { Container, LinkButton, PageHeader } from '../components/ui'
import { useJsonLd, useMeta } from '../lib/meta'
import { CONTACT } from '../data/site'
import { STUDENT_LOGIN } from '../lib/lms'

type QA = { q: string; a: string; link?: { to: string; label: string } }

// Answers stay within what Q Academy has confirmed. Funding, job support and tax receipts are worded
// conservatively until the team confirms the details (see docs/feedback-status.md, Tejal round 2).
export const FAQ_GROUPS: { title: string; items: QA[] }[] = [
  {
    title: 'Learning online',
    items: [
      { q: 'How are courses delivered?', a: 'All courses run online. Self-paced courses let you start any time and study at your own pace on our learning platform. Live online courses are taught by an instructor in scheduled classes, in Pacific Time.' },
      { q: 'What do I need to take part?', a: 'A laptop or desktop with a reliable internet connection. Live online classes also need a webcam and microphone. Phones are fine for reviewing material but not for live classes.' },
      { q: 'When does my course start?', a: 'Self-paced courses start as soon as your enrolment is confirmed. Live online courses run in intakes through the year; an advisor confirms your start date and class times when you enrol.' },
      { q: 'How long does a course take?', a: 'Every course page lists the total hours. Self-paced learners set their own pace. Live online courses can run as full days, half days or a schedule agreed with your advisor.' },
    ],
  },
  {
    title: 'Certificates and exams',
    items: [
      { q: 'Do I get a certificate?', a: 'Yes. Learners who complete a course receive a Q Academy course certificate, which you can add to your resume and to LinkedIn under Licences and certifications.' },
      { q: 'Do courses prepare me for industry exams?', a: 'Some courses prepare you for a vendor exam, for example from AWS, Microsoft, CompTIA or (ISC)². The course page names the exam where this applies. The exam itself is booked with, and the credential issued by, that vendor.' },
      { q: 'Are exam fees included?', a: 'No. Vendor exam fees are not included in the course price unless the course page says otherwise. You book and pay for the exam with the vendor or its testing partner.' },
      { q: 'What about CIRO continuing education credit?', a: 'Ask an advisor about the finance track. Your firm’s compliance team decides what counts toward your continuing education requirement.', link: { to: '/ciro', label: 'See the finance track' } },
    ],
  },
  {
    title: 'Fees, payment and refunds',
    items: [
      { q: 'How do I pay?', a: 'Add a course to your cart and pay securely online. Employers can ask for an invoice for team training.' },
      { q: 'Are prices in Canadian dollars? What about tax?', a: 'Prices are in Canadian dollars, before any applicable tax. Tax is shown on the payment page before you pay.' },
      { q: 'Can I get a refund?', a: 'Cancel before the course starts for a full refund, or within the first two classes for a partial refund, less the cost of those classes.', link: { to: '/cancellations-refund', label: 'Read the refund policy' } },
    ],
  },
  {
    title: 'Support and next steps',
    items: [
      { q: 'How do I sign in to my course?', a: 'After you enrol, your access details are sent to the email you used. Sign in to the student dashboard in your web browser to start learning.', link: { to: '/how-to-enrol', label: 'See how enrolment works' } },
      { q: 'Who do I contact if I need help?', a: `Email ${CONTACT.general.email}${CONTACT.general.phone ? ` or call ${CONTACT.general.phone.label}` : ''} with your name and course. We reply within one business day (Pacific Time).` },
      { q: 'I am new to tech. Where should I start?', a: 'Start with a short beginner course and build from there. The Start here page suggests one first course for data, cloud, cyber security and AI.', link: { to: '/start-here', label: 'New to tech? Start here' } },
      { q: 'Which career track is right for me?', a: 'Choose Data Analyst if you like finding answers in numbers, Data Engineering if you like building systems, Cloud Fundamentals if you want to work with cloud services, or AI at Work if you want to understand and use AI.', link: { to: '/career-tracks', label: 'Compare the career tracks' } },
    ],
  },
]

function Accordion({ items }: { items: QA[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((f, i) => (
        <div key={f.q}>
          <h3>
            <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex min-h-11 w-full items-center justify-between gap-6 py-4 text-left text-lg font-medium">
              {f.q}
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-ink-2">{open === i ? <Minus size={14} weight="bold" /> : <Plus size={14} weight="bold" />}</span>
            </button>
          </h3>
          {/* Answers stay in the HTML (hidden when closed) so search engines and screen readers find them. */}
          <div hidden={open !== i} className="max-w-[68ch] pb-5 leading-relaxed text-ink-2">
            <p>{f.a}</p>
            {f.link && (
              <Link to={f.link.to} className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-medium text-accent-text">
                {f.link.label} <ArrowRight size={14} weight="bold" />
              </Link>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function Faq() {
  useMeta('Frequently Asked Questions', 'Answers about online learning, certificates, exam fees, payment, refunds and support at Q Academy.')
  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_GROUPS.flatMap((g) => g.items).map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  })
  return (
    <>
      <PageHeader eyebrow="Help" title="Frequently asked questions" intro="Online learning, certificates, exam fees, payment, refunds and support." />
      <Container className="grid gap-14 py-16 lg:grid-cols-[14rem_1fr]">
        <nav aria-label="FAQ topics" className="hidden lg:block">
          <ul className="sticky top-40 space-y-1">
            {FAQ_GROUPS.map((g) => (
              <li key={g.title}>
                <a href={`#${slug(g.title)}`} className="flex min-h-11 items-center text-ink-2 hover:text-accent-text">{g.title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-14">
          {FAQ_GROUPS.map((g) => (
            <section key={g.title} id={slug(g.title)} className="scroll-mt-40">
              <h2 className="mb-4 text-2xl font-semibold tracking-tight">{g.title}</h2>
              <Accordion items={g.items} />
            </section>
          ))}
          <p className="text-lg text-ink-2">
            Still have a question?{' '}
            <Link to="/contact-us" className="font-medium text-accent-text underline underline-offset-4">Talk to an advisor</Link>.
          </p>
        </div>
      </Container>
    </>
  )
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, '-')

const STEPS = [
  { Icon: MagnifyingGlass, title: 'Choose your course', body: 'Browse the catalogue or search by skill. Each course page shows the hours, level, format, what you will learn and the price in Canadian dollars. Not sure which level? Talk to an advisor.' },
  { Icon: ShoppingCart, title: 'Add it to your cart', body: 'Select Add to cart on the course page. Add a promo code in the cart if you have one.' },
  { Icon: CreditCard, title: 'Pay securely online', body: 'Enter your name, email and phone, then pay securely. Tax, if any, is shown before you pay. Courses without online payment have an enquiry button instead, and an advisor sends you an invoice.' },
  { Icon: EnvelopeSimple, title: 'Get your access details', body: 'Once payment is confirmed, your course access details are sent to the email you entered. For live online courses, an advisor confirms your start date and class times.' },
  { Icon: SignIn, title: 'Sign in and start learning', body: 'Sign in to the student dashboard in your web browser, on a laptop or desktop, and open your course.' },
]

export function HowToEnrol() {
  useMeta('How to Enrol', 'How to enrol in a Q Academy course: choose a course, pay online, get your access details and sign in.')
  return (
    <>
      <PageHeader eyebrow="Enrolment" title="How to enrol" intro="Five steps from choosing a course to your first lesson. Most learners are set up within a day." />
      <Container className="py-16">
        <ol className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map(({ Icon, title, body }, i) => (
            <li key={title} className="rounded-2xl border border-line bg-surface p-6">
              <div className="flex items-center gap-3">
                <span className="flex size-9 items-center justify-center rounded-full bg-accent text-sm font-semibold text-on-accent tabular-nums">{i + 1}</span>
                <Icon size={22} className="text-accent-text" />
              </div>
              <h2 className="mt-4 text-lg font-semibold">{title}</h2>
              <p className="mt-1.5 leading-relaxed text-ink-2">{body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {[
            { title: 'Payment options', body: 'Pay securely online, or ask for an invoice for employer and team training.' },
            { title: 'Taxes', body: 'Prices are in Canadian dollars, before any applicable tax. The payment page shows the tax before you pay.' },
            { title: 'Refunds', body: 'Full refund if you cancel before the course starts. Partial refund within the first two classes.', link: { to: '/cancellations-refund', label: 'Refund policy' } },
          ].map((b) => (
            <div key={b.title} className="rounded-2xl bg-surface-2 p-6">
              <h2 className="font-semibold">{b.title}</h2>
              <p className="mt-1.5 leading-relaxed text-ink-2">{b.body}</p>
              {b.link && (
                <Link to={b.link.to} className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-medium text-accent-text">
                  {b.link.label} <ArrowRight size={14} weight="bold" />
                </Link>
              )}
            </div>
          ))}
        </div>

        <section aria-labelledby="help-h" className="mt-14 rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <h2 id="help-h" className="text-lg font-semibold">Need help enrolling?</h2>
          <p className="mt-1.5 text-ink-2">We reply within one business day (Pacific Time).</p>
          <div className="mt-3 flex flex-col gap-x-8 sm:flex-row">
            <a href={`mailto:${CONTACT.general.email}`} className="flex min-h-11 items-center gap-2.5 font-medium text-accent-text hover:underline"><EnvelopeSimple size={20} /> {CONTACT.general.email}</a>
            {CONTACT.general.phone && <a href={CONTACT.general.phone.href} className="flex min-h-11 items-center gap-2.5 font-medium text-accent-text hover:underline"><Phone size={20} /> {CONTACT.general.phone.label}</a>}
            <Link to="/contact-us" className="flex min-h-11 items-center gap-2 font-medium text-accent-text hover:underline">Send us a message <ArrowRight size={14} weight="bold" /></Link>
          </div>
        </section>

        <div className="mt-14 flex flex-col gap-3 sm:flex-row">
          <LinkButton to="/courses">
            Browse courses <ArrowRight size={16} weight="bold" />
          </LinkButton>
          <a href={STUDENT_LOGIN} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-line bg-surface px-5 text-[15px] font-semibold hover:border-ink-2/40">
            <SignIn size={18} /> Student log in
          </a>
          <LinkButton to="/faq" variant="ghost">
            <Laptop size={18} /> Read the FAQ
          </LinkButton>
        </div>
      </Container>
    </>
  )
}
