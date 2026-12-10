import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Certificate, ClipboardText, Buildings, SealCheck, MagnifyingGlass, Plus, Minus, ArrowDown } from '@phosphor-icons/react'
import { Container, Reveal, SectionHeading } from '../components/ui'
import { CiroCard } from '../components/cards'
import { CIRO_GOLD, CIRO_NAVY } from '../components/cardTheme'
import { CIRO_CE, CIRO_COURSE_IDS, CIRO_COURSES, CIRO_LABEL, CIRO_PROGRAMS, type CiroProgram } from '../data/ciro'
import { cad, courseForCiro, coursePath, useCatalog } from '../lib/catalog'
import { useMeta } from '../lib/meta'

const LEVEL_ORDER = ['Beginner', 'Intermediate', 'Expert', 'All levels']
const BRANCH = `/contact-us?program=${encodeURIComponent('CIRO training for a firm or branch')}`

const FAQ = [
  {
    q: 'Do these courses count toward continuing education?',
    a: `Yes. Each course on this page is CIRO CE accredited for 20.00 Professional Development credits for Investment Dealer (CIRO-ID) and Mutual Fund Dealer (CIRO-MFD, CERTS) Approved Persons, in CE ${CIRO_CE.cycle}. The credits do not count toward Compliance credits. ${CIRO_CE.disclaimer}`,
  },
  {
    q: 'Which path should I start with?',
    a: 'Choose Retail Banking if you advise clients, lend or lead a team in a bank or credit union. Choose Financial Planning and Insurance if you build complete client plans. Within each path, start with the Beginner course and work up.',
  },
  {
    q: 'Can our firm enrol a whole branch or team?',
    a: 'Yes. We run finance courses for groups, live online, scheduled around your operations, with group pricing. Tell us the team size and timeline and an advisor will send a proposal.',
  },
  {
    q: 'How is completion recorded?',
    a: 'Learners who complete a course receive a Q Academy course certificate. Tell us what your compliance team needs for its records and we will confirm the reporting we can provide before you enrol.',
  },
]

export default function Ciro() {
  useMeta(`${CIRO_LABEL} Courses`, `Courses in retail banking, financial planning and insurance, for advisors, planners and branch teams.`)
  const { COURSES } = useCatalog()
  const [track, setTrack] = useState<CiroProgram | ''>('')
  const [q, setQ] = useState('')
  const [maxHours, setMaxHours] = useState(0)
  const [open, setOpen] = useState<number | null>(0)

  const rows = useMemo(
    () =>
      CIRO_COURSES.map((c) => ({ c, course: courseForCiro(c, COURSES) }))
        .filter(({ c }) => (!track || c.program === track) && (!maxHours || c.hours <= maxHours) && (!q || `${c.name} ${c.summary}`.toLowerCase().includes(q.toLowerCase())))
        .sort((a, b) => a.c.program.localeCompare(b.c.program) || LEVEL_ORDER.indexOf(a.course?.level ?? '') - LEVEL_ORDER.indexOf(b.course?.level ?? '') || a.c.hours - b.c.hours),
    [COURSES, track, q, maxHours],
  )
  const hours = CIRO_COURSES.map((c) => c.hours)

  return (
    <>
      {/* Navy hero: the one exception to the white background, used to mark the premium line. */}
      <section className="relative isolate overflow-hidden pb-16 pt-44 text-white sm:pb-20 sm:pt-52" style={{ background: CIRO_NAVY }}>
        <div className="absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
        <div className="absolute -right-40 -top-40 -z-10 size-[34rem] rounded-full bg-[#1d4f86]/40 blur-3xl" />
        <Container>
          <p className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold text-[#0c2340]" style={{ background: CIRO_GOLD }}>
            <SealCheck size={16} weight="fill" /> {CIRO_CE.badge}
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-semibold leading-[1.04] tracking-tight text-balance sm:text-6xl">
            {CIRO_CE.heading}
          </h1>
          <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-white/80">
            Finance courses in two learning paths, from your first securities course to advanced planning, tax and estate advice.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="#finder" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold text-[#0c2340]" style={{ background: CIRO_GOLD }}>
              Find a course <ArrowDown size={16} weight="bold" />
            </a>
            <Link to={BRANCH} className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 px-6 text-[15px] font-semibold text-white hover:bg-white/10">
              Train your branch
            </Link>
          </div>
          <dl className="mt-14 grid max-w-3xl grid-cols-3 gap-6 border-t border-white/15 pt-8">
            {[
              ['20', 'PD credits per course'],
              ['Cycle 11', 'CE cycle, 2026–2027'],
              [`${Math.min(...hours)} to ${Math.max(...hours)}`, 'hours per course'],
            ].map(([v, l]) => (
              <div key={l}>
                <dd className="text-3xl font-semibold tabular-nums sm:text-4xl">{v}</dd>
                <dt className="mt-1 text-sm text-white/65">{l}</dt>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <section className="py-16 sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-3">
          {[
            { Icon: SealCheck, title: 'CIRO CE accredited', body: `Each course carries 20.00 Professional Development credits for Investment Dealer (CIRO-ID) and Mutual Fund Dealer (CIRO-MFD, CERTS) Approved Persons, in CE ${CIRO_CE.cycle}. Credits are subject to your sponsoring firm’s acceptance.` },
            { Icon: Certificate, title: 'Certificates', body: 'Learners who complete a course receive a Q Academy course certificate. Keep it with your training records and share it with your compliance team.' },
            { Icon: ClipboardText, title: 'Support for compliance teams', body: 'Enrolling a team? Tell us what your compliance team needs for its records and we will confirm the completion reporting we can provide before you start.' },
          ].map(({ Icon, title, body }) => (
            <Reveal key={title}>
              <Icon size={30} weight="duotone" className="text-accent-text" />
              <h2 className="mt-4 text-xl font-semibold tracking-tight">{title}</h2>
              <p className="mt-2 leading-relaxed text-ink-2">{body}</p>
            </Reveal>
          ))}
        </Container>
      </section>

      <section className="border-t border-line bg-surface py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Learning paths" title="Two tracks, ordered from foundation to advanced." intro="Start where your experience fits and work up. Every course stands alone, so you can also take just one." />
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            {CIRO_PROGRAMS.map((p) => {
              const steps = CIRO_COURSES.filter((c) => c.program === p.name)
                .map((c) => ({ c, course: courseForCiro(c, COURSES) }))
                .sort((a, b) => LEVEL_ORDER.indexOf(a.course?.level ?? '') - LEVEL_ORDER.indexOf(b.course?.level ?? '') || a.c.hours - b.c.hours)
              return (
                <div key={p.name} id={p.name === 'Retail Banking' ? 'retail-banking' : 'planning'} className="scroll-mt-40">
                  <h3 className="text-2xl font-semibold tracking-tight">{p.name}</h3>
                  <p className="mt-2 max-w-[52ch] leading-relaxed text-ink-2">{p.intro}</p>
                  <ol className="mt-6 border-l-2 border-[#0c2340]/20 dark:border-white/15">
                    {steps.map(({ c, course }, i) => (
                      <li key={c.slug} className="relative pb-5 pl-6 last:pb-0">
                        <span className="absolute -left-[9px] top-1 flex size-4 items-center justify-center rounded-full border-2 border-surface" style={{ background: i === 0 ? CIRO_GOLD : CIRO_NAVY }} />
                        <Link to={course ? coursePath(course) : '/ciro'} className="group block rounded-xl p-2 -m-2 hover:bg-accent-soft/60">
                          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{course?.level ?? 'All levels'} · {c.hours} h</span>
                          <span className="mt-0.5 block font-semibold leading-snug group-hover:text-accent-text">{c.name}</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      <section id="finder" className="scroll-mt-36 py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Course finder" title="Every course in this track in one place." intro="Filter by track or length, or search by topic." />
          <div className="mt-8 flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative block lg:w-80">
              <span className="sr-only">Search finance courses</span>
              <MagnifyingGlass size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input id="ciro-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. mortgage, estate, retirement" className="min-h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] outline-none placeholder:text-muted focus:border-accent" />
            </label>
            <div className="flex flex-wrap gap-2">
              {(['', ...CIRO_PROGRAMS.map((p) => p.name)] as const).map((t) => (
                <button key={t || 'all'} onClick={() => setTrack(t)} aria-pressed={track === t} className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium ${track === t ? 'border-[#0c2340] bg-[#0c2340] text-white dark:border-[#c9a45c] dark:bg-[#c9a45c] dark:text-[#0c2340]' : 'border-line bg-surface text-ink-2 hover:text-ink'}`}>
                  {t || 'Both tracks'}
                </button>
              ))}
              <label className="relative">
                <span className="sr-only">Maximum length</span>
                <select id="ciro-hours" value={maxHours} onChange={(e) => setMaxHours(Number(e.target.value))} className="min-h-10 appearance-none rounded-full border border-line bg-surface px-4 text-sm font-medium text-ink-2 outline-none focus:border-accent">
                  <option value={0}>Any length</option>
                  <option value={40}>Up to 40 hours</option>
                  <option value={70}>Up to 70 hours</option>
                  <option value={110}>Up to 110 hours</option>
                </select>
              </label>
            </div>
          </div>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full min-w-[40rem] text-left text-[15px]">
              <caption className="sr-only">{CIRO_LABEL} courses</caption>
              <thead className="border-b border-line bg-surface-2 text-sm text-ink-2">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Course</th>
                  <th scope="col" className="px-5 py-3 font-medium">Track</th>
                  <th scope="col" className="px-5 py-3 font-medium">Level</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Hours</th>
                  <th scope="col" className="px-5 py-3 font-medium">CIRO course ID</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">PD credits</th>
                  <th scope="col" className="px-5 py-3 text-right font-medium">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {rows.map(({ c, course }) => (
                  <tr key={c.slug} className="hover:bg-accent-soft/50">
                    <td className="px-5 py-3.5">
                      <Link to={course ? coursePath(course) : '/ciro'} className="font-medium hover:text-accent-text">
                        {c.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-ink-2">{c.program}</td>
                    <td className="px-5 py-3.5 text-ink-2">{course?.level ?? 'All levels'}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{c.hours}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap tabular-nums text-ink-2">{CIRO_COURSE_IDS[c.slug] ?? 'Pending'}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums">{c.ceCredits.toFixed(2)}</td>
                    <td className="px-5 py-3.5 text-right font-medium tabular-nums">{cad(course?.price ?? null)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {rows.length === 0 && <p className="p-6 text-center text-ink-2">No courses match. Clear the search or choose another track.</p>}
          </div>
          <p className="mt-4 max-w-[90ch] text-sm leading-relaxed text-muted">
            Hours are hours of instruction; credits are CIRO CE Professional Development credits for {CIRO_CE.cycle}. {CIRO_CE.disclaimer}
          </p>
        </Container>
      </section>

      <section className="border-t border-line bg-surface py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Featured" title="Start with the core courses." />
          <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {['canadian-investment-and-securities-essentials', 'personal-financial-services', 'advanced-financial-planning-strategies']
              .flatMap((slug) => CIRO_COURSES.find((x) => x.slug === slug) ?? [])
              .map((c) => (
                <li key={c.slug}>
                  <CiroCard c={c} course={courseForCiro(c, COURSES)} />
                </li>
              ))}
          </ul>
        </Container>
      </section>

      <section id="firms" className="scroll-mt-36 py-16 sm:py-24">
        <Container>
          <div className="relative isolate grid gap-10 overflow-hidden rounded-3xl p-8 text-white sm:p-12 lg:grid-cols-[1.1fr_1fr]" style={{ background: CIRO_NAVY }}>
            <div className="absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:32px_32px]" />
            <div>
              <Buildings size={34} weight="duotone" style={{ color: CIRO_GOLD }} />
              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">For firms and branches</h2>
              <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-white/80">
                {CIRO_CE.firms}
              </p>
              <p className="mt-3 max-w-[52ch] leading-relaxed text-white/75">
                Enrol a whole branch, region or new-hire cohort. We schedule around your operations, deliver live online, and price for groups.
              </p>
            </div>
            <div className="flex flex-col justify-center gap-4">
              <ul className="space-y-2.5 text-white/85">
                {['Group pricing for teams and cohorts', 'Live online, at times that suit your branch', 'Courses chosen to match each role', 'Completion records agreed with your compliance team'].map((x) => (
                  <li key={x} className="flex gap-2.5">
                    <SealCheck size={20} weight="fill" className="mt-0.5 shrink-0" style={{ color: CIRO_GOLD }} />
                    {x}
                  </li>
                ))}
              </ul>
              <Link to={BRANCH} className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-full px-6 text-[15px] font-semibold text-[#0c2340]" style={{ background: CIRO_GOLD }}>
                Request group pricing <ArrowRight size={16} weight="bold" />
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-surface py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight">Questions about these courses</h2>
            <p className="mt-4 text-ink-2">
              Something else? <Link to={BRANCH} className="font-medium text-accent-text underline underline-offset-4">Talk to a finance advisor</Link>.
            </p>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map((f, i) => (
              <div key={f.q}>
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} className="flex min-h-11 w-full items-center justify-between gap-6 py-5 text-left text-lg font-medium">
                  {f.q}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line">{open === i ? <Minus size={14} weight="bold" /> : <Plus size={14} weight="bold" />}</span>
                </button>
                <p hidden={open !== i} className="max-w-[62ch] pb-5 leading-relaxed text-ink-2">{f.a}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
