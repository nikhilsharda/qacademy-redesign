import { IMG } from '../lib/images'
import { ArrowRight, UsersThree, Laptop, Buildings, CheckCircle } from '@phosphor-icons/react'
import { Container, LinkButton, PageHeader, Reveal } from '../components/ui'
import { CLIENT_LOGOS, FORMATS } from '../data/site'
import { useMeta } from '../lib/meta'

const STEPS = [
  { title: 'Assess', body: 'We meet your managers, review the roles and test current skill levels where useful.' },
  { title: 'Design', body: 'We pick courses and levels, then tailor exercises to your own documents and systems.' },
  { title: 'Deliver', body: 'Live online sessions, scheduled around your operations.' },
  { title: 'Report', body: 'Weekly progress reports for each learner, and a summary when the program ends.' },
]

// From the live qacademy.ca corporate page.
const OUTCOMES = [
  'Role-based assessments that show skills gaps and where people can advance',
  'Training for the roles that drive change in your organization',
  'Leadership skills to engage and motivate employees through change',
  'Hands-on projects so people learn and apply skills faster',
]

const FORMAT_ICONS = [Laptop, UsersThree, Buildings]

export default function Corporate() {
  useMeta('Corporate Training', 'Instructor-led training programs for employers, government teams and colleges across Canada.')
  return (
    <>
      <PageHeader
        eyebrow="For employers, government and colleges"
        title="Practical training that grows your team’s capacity"
        intro="Instructor-led programs for teams of every size, from a single new hire to a whole department. Public bodies and private employers across Canada train with us."
      >
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to="/contact-us?program=Corporate%20or%20government%20training">
            Plan your program <ArrowRight size={16} weight="bold" />
          </LinkButton>
          <LinkButton to="/courses" variant="secondary">
            Browse courses
          </LinkButton>
        </div>
      </PageHeader>

      <section className="py-24">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="overflow-hidden rounded-2xl">
              <img src={IMG.hero} alt="A small team in a live training session" className="aspect-[4/3] w-full object-cover" loading="lazy" />
            </div>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">How a program comes together.</h2>
            <ol className="mt-10 space-y-8">
              {STEPS.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[2.75rem_1fr] gap-4">
                  <span className="flex size-11 items-center justify-center rounded-full bg-accent-soft font-semibold tabular-nums text-accent-text">{i + 1}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{s.title}</h3>
                    <p className="mt-1 leading-relaxed text-ink-2">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </Container>
      </section>

      <section className="border-t border-line bg-surface-2 py-24">
        <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Strengthen critical skills across every team.</h2>
            <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-ink-2">In-demand tech, data and leadership skills that raise business impact and agility.</p>
          </Reveal>
          <ul className="grid gap-3 sm:grid-cols-2">
            {OUTCOMES.map((o, i) => (
              <li key={o}>
                <Reveal delay={i * 0.05} className="h-full">
                  <div className="flex h-full gap-3 rounded-2xl border border-line bg-surface p-5 leading-relaxed">
                    <CheckCircle size={22} weight="fill" className="mt-0.5 shrink-0 text-accent" />
                    {o}
                  </div>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section id="formats" className="scroll-mt-40 border-y border-line bg-surface py-24">
        <Container>
          <Reveal>
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-4xl">Three ways to learn, priced to match.</h2>
            <p className="mt-4 max-w-[60ch] text-lg leading-relaxed text-ink-2">
              Most courses run in all three formats. One-on-one training is available for every course. Full days, half days or a custom schedule.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-[1.2fr_1fr_1fr]">
            {FORMATS.map((f, i) => {
              const Icon = FORMAT_ICONS[i]
              return (
                <Reveal key={f.name} delay={i * 0.06}>
                  <div className={`h-full rounded-2xl p-7 ${i === 1 ? 'bg-accent text-on-accent' : 'border border-line bg-bg'}`}>
                    <Icon size={30} className={i === 1 ? '' : 'text-accent-text'} />
                    <h3 className="mt-5 text-xl font-semibold">{f.name}</h3>
                    <p className={`mt-2 leading-relaxed ${i === 1 ? 'opacity-90' : 'text-ink-2'}`}>{f.body}</p>
                  </div>
                </Reveal>
              )
            })}
          </div>
          <p className="mt-8 max-w-[70ch] text-sm leading-relaxed text-muted">
            British Columbia employers may be eligible for the B.C. Employer Training Grant. Ask an advisor about current eligibility before you budget.
          </p>
        </Container>
      </section>

      <section className="py-24">
        <Container>
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Organizations we have trained.</h2>
          </Reveal>
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {CLIENT_LOGOS.map((c) => (
              <li key={c.name} className="flex h-28 items-center justify-center rounded-2xl border border-line bg-white px-5 transition-transform duration-300 hover:-translate-y-1">
                <img src={c.src} alt={c.name} title={c.name} loading="lazy" style={{ height: c.h ?? 36 }} className={`max-w-full object-contain ${c.dark ? 'brightness-0 opacity-80' : ''}`} />
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-muted">Also Correctional Service Canada, GT Hiring Solutions and other employers across British Columbia.</p>
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl bg-accent-soft p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight">Ready to scope a program?</h2>
              <p className="mt-2 text-ink-2">Tell us the team, the tools and the timeline. We reply within one business day.</p>
            </div>
            <LinkButton to="/contact-us?program=Corporate%20or%20government%20training">
              Plan your program <ArrowRight size={16} weight="bold" />
            </LinkButton>
          </div>
        </Container>
      </section>
    </>
  )
}
