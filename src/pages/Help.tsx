import { Link } from 'react-router-dom'
import { ArrowRight, CreditCard, Laptop, MagnifyingGlass, ShoppingCart, SignIn, EnvelopeSimple, Phone } from '@phosphor-icons/react'
import { Container, LinkButton, PageHeader } from '../components/ui'
import { useJsonLd, useMeta } from '../lib/meta'
import { CONTACT } from '../data/site'
import { STUDENT_LOGIN } from '../lib/lms'

type QA = { q: string; a: string; link?: { to: string; label: string } }

// Answers from the change list, Appendix C (item 22).
// The funding answer waits until WorkBC confirms Q Academy courses qualify for the B.C. Employer Training Grant.
const FUNDING_CONFIRMED = false
const phone = CONTACT.general.phone ? ` or call ${CONTACT.general.phone.label}` : ''

export const FAQ_GROUPS: { title: string; items: QA[] }[] = [
  {
    title: 'Learning online',
    items: [
      { q: 'How are courses delivered?', a: 'All courses are online. Self-paced courses open on our learning platform as soon as you enrol. Live courses are taught by an instructor over Zoom in scheduled classes (Pacific Time), in a small group or one-on-one.' },
      { q: 'What do I need to take part?', a: 'You need a laptop or desktop (not a phone or tablet), an up-to-date Chrome or Edge browser and reliable internet. Live classes also need a webcam and microphone. Some software runs only on Windows, for example Power BI Desktop. The course page lists anything extra.' },
      { q: 'When does my course start?', a: 'Live group courses start on set dates, shown on each course page. One-on-one courses start within a week of enrolment, at times agreed with an advisor. Self-paced courses start as soon as you receive your access email.' },
      { q: 'How long does a course take?', a: 'Each course page shows the total hours. Live group courses run in a Saturday group (3 live hours a week) or an evening group on Tuesday and Thursday (4 live hours a week), so the length depends on the group you join. Your advisor confirms the dates when you enrol.' },
    ],
  },
  {
    title: 'Certificates and exams',
    items: [
      { q: 'Do I get a certificate?', a: 'Yes. You receive a Q Academy certificate of completion showing the course name and hours. It is not a vendor certification or a professional designation.' },
      { q: 'Do courses prepare me for industry exams?', a: 'Some do. If a course prepares for an exam, such as Microsoft PL-300 or AZ-900, the course page says so. The exam fee is not part of the course fee: you book and pay for the exam directly with the exam provider, such as Microsoft. The Q Academy certificate of completion is separate from the provider’s certification. Passing is not guaranteed.' },
      { q: 'Are exam fees included?', a: 'No. The exam fee is not part of the course fee. You book and pay for the exam directly with the exam provider, such as Microsoft for PL-300.' },
      { q: 'What about CIRO continuing education credit?', a: 'Courses marked “CIRO CE accredited” carry 20 Professional Development credits for Investment Dealer and Mutual Fund Dealer Approved Persons in CE Cycle 11 (2026–2027), subject to your sponsoring firm’s acceptance. They do not count toward Compliance credits. Check with your compliance team before you enrol.', link: { to: '/ciro', label: 'See the CIRO CE-accredited courses' } },
    ],
  },
  {
    title: 'Fees, payment and refunds',
    items: [
      { q: 'How do I pay?', a: 'Add the course to your cart and pay securely online by card. Employers can ask for an invoice for team training.' },
      { q: 'Are prices in Canadian dollars? What about tax?', a: 'Yes. Prices are in Canadian dollars, before any applicable tax. The tax is shown before you pay. If a course prepares you for a vendor exam, the exam fee is separate and paid to the vendor.' },
      { q: 'Can I get a refund?', a: 'Live courses: a full refund if you cancel before the first class, and a pro-rata refund for the hours not yet delivered if you cancel before the third class. Self-paced courses: a full refund if you cancel before you open any course material. The policy sets out the formula with an example.', link: { to: '/cancellations-refund', label: 'Read the refund policy' } },
      ...(FUNDING_CONFIRMED
        ? [{ q: 'Is funding available?', a: 'Employers in British Columbia may be able to apply for the B.C. Employer Training Grant for eligible third-party training. The employer applies directly through WorkBC. We can provide a course outline and quote for the application. Our courses are not eligible for student loans.' }]
        : []),
    ],
  },
  {
    title: 'Support and next steps',
    items: [
      { q: 'How do I sign in to my course?', a: 'After you enrol, we email your access details. Sign in to the student dashboard in a web browser on a laptop or desktop.', link: { to: '/how-to-enrol', label: 'See how enrolment works' } },
      { q: 'Who do I contact if I need help?', a: `Email ${CONTACT.general.email}${phone}. We reply within one business day, Pacific Time.` },
      { q: 'I am new to tech. Where should I start?', a: 'Start with our “New to tech” path. It begins with Microsoft Excel and data basics, then moves into the Data Analyst track. An advisor can suggest the right first course.', link: { to: '/start-here', label: 'New to tech? Start here' } },
      { q: 'Which career track is right for me?', a: 'Data Analyst: Excel, SQL and Power BI. Data Engineering: data pipelines and platforms. Cloud Fundamentals: Azure and AWS basics. AI at Work: practical AI tools for your job. Talk to an advisor if you are unsure.', link: { to: '/career-tracks', label: 'Compare the career tracks' } },
      { q: 'Do you help with finding a job?', a: 'Our courses build practical, job-ready skills, and selected courses include a project you can show employers. We do not offer job placement, and we cannot guarantee employment.' },
    ],
  },
]

function Accordion({ items }: { items: QA[] }) {
  // Every answer is shown open: collapsed answers read as unanswered questions (compliance review R2).
  return (
    <dl className="divide-y divide-line border-y border-line">
      {items.map((f) => (
        <div key={f.q} className="py-5">
          <dt className="text-lg font-medium">{f.q}</dt>
          <dd className="mt-2 max-w-[68ch] leading-relaxed text-ink-2">
            <p>{f.a}</p>
            {f.link && (
              <Link to={f.link.to} className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-medium text-accent-text">
                {f.link.label} <ArrowRight size={14} weight="bold" />
              </Link>
            )}
          </dd>
        </div>
      ))}
    </dl>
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
  { Icon: CreditCard, title: 'Pay securely online', body: 'Enter your name, email and phone, then pay by card through Stripe. Tax, if any, is shown before you pay. Courses without online payment have an enquiry button instead, and an advisor sends you an invoice.' },
  { Icon: EnvelopeSimple, title: 'Get your access details', body: 'Once payment is confirmed, your course access details are sent to the email you entered. For live online courses, an advisor confirms your start date and class times.' },
  { Icon: SignIn, title: 'Sign in and start learning', body: 'Sign in to the student dashboard in your web browser, on a laptop or desktop, and open your course.' },
]

export function HowToEnrol() {
  useMeta('How to Enrol', 'How to enrol in a Q Academy course: choose a course, pay online by card through Stripe, get your access details and sign in.')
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
            { title: 'Payment options', body: 'Card payments through Stripe (Visa, Mastercard, American Express, Apple Pay and Google Pay). Invoices for employer and team training.' },
            { title: 'Taxes', body: 'Prices are in Canadian dollars, before any applicable tax. The payment page shows the tax before you pay.' },
            { title: 'Refunds', body: 'Live courses: full refund before the first class, pro-rata refund before the third. Self-paced: full refund before you open any course material.', link: { to: '/cancellations-refund', label: 'Refund policy' } },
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
