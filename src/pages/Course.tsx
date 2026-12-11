import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, Check, Clock, SealCheck, ChartBar, Laptop, UsersThree, CurrencyCircleDollar, Certificate, CalendarBlank, EnvelopeSimple, Briefcase, Target, LinkedinLogo, Medal } from '@phosphor-icons/react'
import { Breadcrumbs, Container, LinkButton, Reveal } from '../components/ui'
import { Cover, CourseCard } from '../components/cards'
import { CIRO_GOLD, CIRO_NAVY } from '../components/cardTheme'
import EnrolButton from '../components/EnrolButton'
import CONTENT from '../data/course-content.json'
import { EXAMS } from '../data/exams'
import { DELIVERY, bodyLabel, cad, ciroFor, courseForCiro, hoursLabel, loadCourseDetail, useCatalog, type CourseDetail } from '../lib/catalog'
import { CIRO_CE, CIRO_COURSE_IDS, CIRO_COURSES, CIRO_SHORT, ciroLabelFor, type CiroModule } from '../data/ciro'
import { ONE_ON_ONE, SCHEDULE, SCHEDULE_SHORT, nextIntake, upcomingIntakes } from '../data/intakes'
import { examBookWith, examCertSeparate, examCode, examFeeLink, examFeeSeparate, examPrepares, examStatement } from '../data/exams'
import { useJsonLd, useMeta, useNoIndex } from '../lib/meta'
import { CONTACT } from '../data/site'
import { trackOf } from '../data/tracks'
import { track } from '../lib/analytics'

type Extra = { objective?: string; skills?: string[]; roles?: string[]; outcomes?: string[]; modules?: string[]; audience?: string[]; requirements?: string[]; summary?: string; override?: boolean }
const EXTRA = CONTENT as Record<string, Extra>
const LEVEL_RANK: Record<string, number> = { Beginner: 0, 'All levels': 1, Intermediate: 1, Advanced: 2, Expert: 2 }
const levelNo = (name: string) => Number(/level\s*(\d+)|level\s+(one|two|three|four|five)/i.exec(name)?.slice(1).find(Boolean)?.replace(/one/i, '1').replace(/two/i, '2').replace(/three/i, '3').replace(/four/i, '4').replace(/five/i, '5') ?? NaN)

const HELP_EMAIL = CONTACT.general.email

export default function Course() {
  const { slug = '' } = useParams()
  const { CATALOG, COURSES, courseBySlug } = useCatalog()
  const c = courseBySlug(slug)
  const [detail, setDetail] = useState<CourseDetail | null>(null)
  const ciro = c ? ciroFor(c) : undefined
  const letter = c ? ciroLabelFor(c.name) : null
  const extra = (c && EXTRA[c.slug]) || {}
  useMeta(c ? c.name : 'Course', ciro?.summary ?? extra.summary ?? (c?.summary || undefined))
  // Courses the LMS has not described yet stay out of search until their content is added.
  const thin = !!c && !c.summary?.trim() && !ciro
  useNoIndex(thin)
  useEffect(() => {
    if (c) track('view_item', { item_id: c.slug, item_name: c.name, price: c.price ?? undefined, currency: 'CAD' })
  }, [c?.slug])

  useEffect(() => {
    let live = true
    setDetail(null)
    if (c) {
      loadCourseDetail(c)
        .then((d) => live && setDetail(d ?? null))
        .catch(() => live && setDetail(null))
    }
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.slug, c?.lmsId])

  const subject = c ? CATALOG.find((s) => s.slug === c.subject) : undefined
  const selfPaced = c?.delivery === 'Self-paced'
  const faq = c
    ? [
        {
          q: 'How is this course delivered?',
          a: selfPaced
            ? 'Self-paced online through the Q Academy learning platform. Start any time, study at your own pace and contact your instructor with questions.'
            : 'Live online with an instructor. Your advisor confirms the next intake, class days and times (Pacific Time) when you enrol.',
        },
        {
          q: 'What device do I need?',
          a: selfPaced
            ? 'A laptop or desktop with a reliable internet connection is recommended. You can review course material on a phone or tablet.'
            : 'A laptop or desktop with a webcam and a reliable internet connection. Phones are not suitable for live classes.',
        },
        { q: 'Do I get a certificate?', a: 'Yes. Learners who complete the course receive a Q Academy certificate of completion showing the course name and hours. It is not a vendor certification or a professional designation.' + (EXAMS[c.slug] ? ` ${examStatement(EXAMS[c.slug])}` : '') + (letter ? ` This course carries 20.00 CIRO CE Professional Development credits for ${CIRO_CE.cycle}. ${CIRO_CE.disclaimer}` : '') },
        {
          q: 'Can I cancel?',
          a: selfPaced
            ? 'Yes. You get a full refund if you cancel before you open any course material.'
            : 'Yes. Cancel before the first class for a full refund, or before the third class for a pro-rata refund of the hours not yet delivered.',
        },
      ]
    : []

  useJsonLd(
    c && subject
      ? {
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'Course',
              name: c.name,
              description: ciro?.summary ?? c.summary ?? c.name,
              provider: { '@type': 'Organization', name: 'Q Academy Ltd.', sameAs: 'https://qacademy.ca' },
              ...(c.price ? { offers: { '@type': 'Offer', price: c.price, priceCurrency: 'CAD', category: 'Paid' } } : {}),
              hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', ...(c.hours ? { courseWorkload: `PT${Math.round(c.hours)}H` } : {}) },
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Courses', item: 'https://qacademy.ca/courses' },
                { '@type': 'ListItem', position: 2, name: subject.category, item: `https://qacademy.ca/courses/subject/${subject.slug}` },
                { '@type': 'ListItem', position: 3, name: c.name },
              ],
            },
            { '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
          ],
        }
      : null,
  )

  if (!c || !subject) return <Navigate to="/courses" replace />

  const related = ciro
    ? CIRO_COURSES.filter((x) => x.program === ciro.program && x.slug !== ciro.slug).flatMap((x) => courseForCiro(x, COURSES) ?? []).slice(0, 4)
    : subject.courses.filter((x) => x.slug !== c.slug).slice(0, 4)
  const branch = `/contact-us?program=${encodeURIComponent(ciro ? 'CIRO training for a firm or branch' : 'Corporate or government training')}&course=${encodeURIComponent(c.name)}`

  const about = ciro?.about ?? detail?.about ?? []
  const highlights = detail?.highlights ?? []
  const learn = ciro?.learn ?? detail?.benefits ?? []
  const modules: CiroModule[] = ciro?.modules ?? (extra.modules ?? detail?.topics ?? []).map((t) => ({ title: t }))
  const audience = ciro?.audience ?? extra.audience ?? (detail?.audience ? [detail.audience] : [])
  // LMS wording 'Mobile phones are not allowed' reads as a ban; say what it means, in line with the FAQ.
  const requirements = (extra.requirements ?? detail?.requirements ?? []).map((r) =>
    /^mobile phones are not allowed\.?$/i.test(r.trim()) ? 'Join live classes from a laptop or desktop, not a phone' : r,
  )
  const intro = ciro?.summary ?? extra.summary ?? c.summary
  const outcomes = ciro?.learn ?? (extra.override && extra.outcomes ? extra.outcomes : learn.length >= 4 ? learn : extra.outcomes?.length ? extra.outcomes : learn)
  const roles = extra.roles?.length ? extra.roles : subject.careers.slice(0, 4)
  // Next step: the next numbered level of this course, else the next CIRO course in its path, else a higher-level course in the subject.
  const pool = ciro ? related : subject.courses.filter((x) => x.slug !== c.slug)
  const n = levelNo(c.name)
  const base = c.name.replace(/level.*$/i, '').trim().toLowerCase()
  const path = trackOf(c.slug)?.courses
  const trackNext = path ? COURSES.find((x) => x.slug === path[path.indexOf(c.slug) + 1]) : undefined
  const nextCourse =
    trackNext ??
    (Number.isFinite(n) ? pool.find((x) => levelNo(x.name) === n + 1 && x.name.toLowerCase().startsWith(base)) : undefined) ??
    (ciro ? related[0] : pool.find((x) => (LEVEL_RANK[x.level] ?? 1) > (LEVEL_RANK[c.level] ?? 1)))
  const exam = EXAMS[c.slug]
  const careerTrack = trackOf(c.slug)
  const credential = letter ? '20 PD credits' : 'Q Academy certificate of completion'
  // Group live intakes are published for the career-track courses only (Appendix E).
  const intake = !selfPaced && careerTrack ? nextIntake() : null
  const startDates = intake ? upcomingIntakes() : ''
  // Prerequisites: the LMS list where there is one, otherwise a plain statement by level.
  const prereqs = requirements.length
    ? requirements
    : [
        c.level === 'Beginner' ? 'No prior experience needed' : 'Working knowledge of the topics in the previous level, or equivalent experience',
        selfPaced ? 'A laptop or desktop with a reliable internet connection' : 'A laptop or desktop with a webcam, microphone and reliable internet connection',
      ]

  return (
    <>
      <section className="border-b border-line bg-surface pb-12 pt-44 sm:pt-48">
        <Container>
          <Breadcrumbs
            items={
              ciro
                ? [{ label: 'Finance & CIRO', to: '/ciro' }, { label: ciro.program, to: `/ciro#${ciro.program === 'Retail Banking' ? 'retail-banking' : 'planning'}` }, { label: c.name }]
                : [{ label: 'Courses', to: '/courses' }, { label: subject.category, to: `/courses/subject/${subject.slug}` }, { label: c.name }]
            }
          />
          <div className="mt-8 grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
            <Reveal>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {ciro ? (
                  <Link to="/ciro" className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold text-[#0c2340]" style={{ background: CIRO_GOLD }}>
                    {letter && <SealCheck size={15} weight="fill" />} {letter?.badge ?? CIRO_SHORT}
                  </Link>
                ) : (
                  <Link to={`/courses/subject/${subject.slug}`} className="rounded-full bg-accent-soft px-3 py-1 font-medium text-accent-text">
                    {subject.category}
                  </Link>
                )}
                <span className="rounded-full border border-line px-3 py-1 text-ink-2">{c.delivery}</span>
                {c.body && c.body !== 'CIRO' && <span className="rounded-full border border-accent/30 px-3 py-1 font-medium text-accent-text">{bodyLabel(c)}</span>}
              </div>
              <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl">{c.name}</h1>
              {/certification/i.test(c.name) && <p className="mt-3 text-sm font-medium text-muted">Learners receive a Q Academy certificate of completion. This is not a professional designation.</p>}
              {exam && !ciro && <p className="mt-3 max-w-[60ch] text-sm font-medium text-ink-2">{examStatement(exam)}</p>}
              {intro && <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-ink-2">{intro}</p>}
              <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(
                  [
                    [Clock, 'Length', hoursLabel(c.hours)],
                    [ChartBar, 'Level', c.level],
                    [Laptop, 'Delivery', c.delivery],
                    [CalendarBlank, 'Start', selfPaced ? 'Any time' : intake ? intake.replace(/^\w+, /, '') : 'Set with your advisor'],
                    [Medal, 'Credential', credential],
                    [CurrencyCircleDollar, 'Price', cad(c.price)],
                  ] as const
                ).map(([Icon, k, v]) => (
                  <div key={k} className="rounded-2xl border border-line bg-bg p-4">
                    <Icon size={20} className="text-accent-text" />
                    <dt className="mt-3 text-[13px] text-muted">{k}</dt>
                    <dd className="mt-0.5 font-semibold tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <EnrolButton course={c} label={ciro ? 'Enrol individually' : undefined} />
                <LinkButton to={branch} variant="secondary">
                  {ciro ? 'Train your branch' : 'Train a team'}
                </LinkButton>
              </div>
            </Reveal>
            <Reveal delay={0.06}>
              <div className="aspect-[3/2] overflow-hidden rounded-2xl shadow-[0_30px_60px_-40px_rgba(12,35,64,0.6)]">
                <Cover slug={c.slug} subject={c.subject} subjectName={ciro ? ciro.program : subject.category} title={c.name} ciro={c.ciroCE} badge={letter?.badge} meta={`${hoursLabel(c.hours)} · ${c.level} · ${c.delivery}`} />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {ciro && letter && (
        <section aria-labelledby="credits-h" className="text-white" style={{ background: CIRO_NAVY }}>
          <Container className="py-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h2 id="credits-h" className="flex items-center gap-3 text-xl font-semibold">
                <SealCheck size={24} weight="fill" style={{ color: CIRO_GOLD }} />
                {CIRO_CE.badge}
              </h2>
              <Link to="/ciro" className="inline-flex min-h-11 items-center gap-1.5 font-semibold" style={{ color: CIRO_GOLD }}>
                All {CIRO_SHORT} courses <ArrowRight size={15} weight="bold" />
              </Link>
            </div>
            {CIRO_COURSE_IDS[ciro.slug] && (
              <p className="mt-3 font-medium text-white/85">
                CIRO course ID: {CIRO_COURSE_IDS[ciro.slug]} · CE {CIRO_CE.cycle} · {CIRO_CE.credits} PD credits
              </p>
            )}
            <dl className="mt-6 grid gap-px overflow-hidden rounded-2xl bg-white/15 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  ['Investment Dealer (CIRO-ID)', `Professional Development: ${ciro.ceCredits.toFixed(2)} credits${CIRO_COURSE_IDS[ciro.slug] ? ` · Course ID ${CIRO_COURSE_IDS[ciro.slug]}` : ''}`],
                  ['Mutual Fund Dealer (CIRO-MFD, CERTS)', `Professional Development: ${ciro.ceCredits.toFixed(2)} credits`],
                  ['CE cycle', CIRO_CE.cycle],
                  ['Course length', `${ciro.hours} hours of instruction`],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="p-5" style={{ background: CIRO_NAVY }}>
                  <dt className="text-sm text-white/65">{k}</dt>
                  <dd className="mt-1 font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 max-w-[95ch] text-sm leading-relaxed text-white/75">{CIRO_CE.disclaimer}</p>
          </Container>
        </section>
      )}

      <Container className="grid gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_21rem]">
        <div className="min-w-0 space-y-14">
          {(extra.objective || (extra.skills?.length ?? 0) > 0) && (
            <section aria-labelledby="objective-h" className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
              {extra.objective && (
                <>
                  <h2 id="objective-h" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.08em] text-accent-text">
                    <Target size={18} weight="bold" /> Course objective
                  </h2>
                  <p className="mt-3 max-w-[64ch] text-xl leading-relaxed text-ink">{extra.objective}</p>
                </>
              )}
              {extra.skills && extra.skills.length > 0 && (
                <div className={extra.objective ? 'mt-6 border-t border-line pt-5' : ''}>
                  <h3 className="text-sm font-medium text-muted">Skills you will gain</h3>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {extra.skills.map((k) => (
                      <li key={k} className="rounded-full bg-accent-soft px-3 py-1.5 text-sm font-medium text-accent-text">{k}</li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {(about.length > 0 || highlights.length > 0) && (
            <section aria-labelledby="overview-h">
              <h2 id="overview-h" className="text-2xl font-semibold tracking-tight">Course overview</h2>
              <div className="mt-4 max-w-[68ch] space-y-4 text-lg leading-relaxed text-ink-2">
                {about.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
              {!ciro && highlights.length > 0 && (
                <ul className="mt-6 max-w-[68ch] space-y-3">
                  {highlights.map((h) => (
                    <li key={h} className="flex gap-3 leading-relaxed text-ink-2">
                      <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {outcomes.length > 0 && (
            <section aria-labelledby="learn-h">
              <h2 id="learn-h" className="text-2xl font-semibold tracking-tight">Learning outcomes</h2>
              <p className="mt-2 text-ink-2">By the end of this course you will be able to:</p>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {outcomes.map((l) => (
                  <li key={l} className="flex gap-3 rounded-2xl border border-line bg-surface p-4 leading-relaxed">
                    <Check size={18} weight="bold" className="mt-1 shrink-0 text-accent-text" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {modules.length > 0 && (
            <section aria-labelledby="curriculum-h">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="curriculum-h" className="text-2xl font-semibold tracking-tight">Curriculum</h2>
                <p className="text-sm text-muted">{modules.length} {modules.length === 1 ? 'module' : 'modules'}</p>
              </div>
              <ol className="mt-6 divide-y divide-line border-y border-line">
                {modules.map((m, i) => (
                  <li key={m.title + i} className="grid grid-cols-[2.5rem_1fr] gap-3 py-4">
                    <span className="pt-0.5 text-sm font-semibold tabular-nums text-muted">{String(i + 1).padStart(2, '0')}</span>
                    {m.topics ? (
                      <details className="group">
                        <summary className="flex min-h-7 cursor-pointer list-none items-center justify-between gap-4 font-medium">
                          {m.title}
                          <span className="shrink-0 text-sm text-muted group-open:hidden">{m.topics.length} topics</span>
                          <span className="hidden shrink-0 text-sm text-muted group-open:inline">Hide</span>
                        </summary>
                        <ul className="mt-3 space-y-1.5 text-[15px] text-ink-2">
                          {m.topics.map((t) => (
                            <li key={t} className="flex gap-2">
                              <span aria-hidden className="mt-2.5 size-1 shrink-0 rounded-full bg-muted" />
                              {t}
                            </li>
                          ))}
                        </ul>
                      </details>
                    ) : (
                      <span className="font-medium">{m.title}</span>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}

          <section aria-labelledby="runs-h" className="grid gap-4 sm:grid-cols-2">
            <h2 id="runs-h" className="sr-only">How this course runs</h2>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <CalendarBlank size={24} className="text-accent-text" />
              <h3 className="mt-3 text-lg font-semibold">{selfPaced ? 'Start any time' : 'Next intake'}</h3>
              <p className="mt-1.5 leading-relaxed text-ink-2">
                {selfPaced
                  ? 'Get access as soon as you enrol and study on your own schedule.'
                  : intake
                    ? `Group start dates: ${startDates}. ${SCHEDULE} ${ONE_ON_ONE}`
                    : `Live online. An advisor confirms the start date and class times (Pacific Time) when you enrol. ${ONE_ON_ONE}`}
              </p>
              <p className="mt-3 text-sm text-muted">{DELIVERY[c.delivery]}</p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-6">
              <Certificate size={24} className="text-accent-text" />
              <h3 className="mt-3 text-lg font-semibold">Certificate of completion</h3>
              <p className="mt-1.5 leading-relaxed text-ink-2">
                Complete the course to earn a Q Academy certificate of completion
                {letter
                  ? `. It is not a professional designation. The course carries 20.00 CIRO CE Professional Development credits for ${CIRO_CE.cycle}, subject to your sponsoring firm’s acceptance.`
                  : exam
                    ? `. ${examStatement(exam)}`
                    : '.'}
              </p>
            </div>
          </section>

          {(roles.length > 0 || nextCourse || careerTrack) && (
            <section aria-labelledby="career-h">
              <h2 id="career-h" className="text-2xl font-semibold tracking-tight">Career pathway</h2>
              <p className="mt-2 max-w-[64ch] text-ink-2">Roles that use these skills.</p>
              {roles.length > 0 && (
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {roles.map((r) => (
                    <li key={r} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 font-medium">
                      <Briefcase size={20} className="shrink-0 text-accent-text" /> {r}
                    </li>
                  ))}
                </ul>
              )}
              {careerTrack && (
                <Link to={`/career-tracks/${careerTrack.slug}`} className="group mt-4 flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 hover:border-accent/60">
                  <span>
                    <span className="block text-sm font-medium text-accent-text">Part of a career track</span>
                    <span className="mt-0.5 block text-lg font-semibold text-ink">{careerTrack.name}: {careerTrack.tagline}</span>
                  </span>
                  <ArrowRight size={20} weight="bold" className="shrink-0 text-accent-text transition-transform group-hover:translate-x-1" />
                </Link>
              )}
              {nextCourse && (
                <Link to={`/courses/${nextCourse.slug}`} className="group mt-4 flex items-center justify-between gap-4 rounded-2xl bg-accent-soft p-5 hover:bg-accent-soft/70">
                  <span>
                    <span className="block text-sm font-medium text-accent-text">Next course in your path</span>
                    <span className="mt-0.5 block text-lg font-semibold text-ink">{nextCourse.name}</span>
                  </span>
                  <ArrowRight size={20} weight="bold" className="shrink-0 text-accent-text transition-transform group-hover:translate-x-1" />
                </Link>
              )}
            </section>
          )}

          <section aria-labelledby="profile-h">
            <h2 id="profile-h" className="text-2xl font-semibold tracking-tight">What you can show employers</h2>
            <ul className="mt-6 space-y-3">
              {[
                [Certificate, 'Q Academy certificate of completion', 'Issued when you complete the course, with the course name and hours.'],
                ...(letter ? [[SealCheck, letter.badge, `20.00 Professional Development credits for Investment Dealer and Mutual Fund Dealer Approved Persons, ${CIRO_CE.cycle}, subject to your sponsoring firm’s acceptance.`] as const] : []),
                ...(exam && !ciro ? [[Medal, `${exam} exam`, `${examPrepares(exam)} ${examFeeSeparate(exam)} ${examCertSeparate(exam)}`] as const] : []),
                [LinkedinLogo, 'Add it to LinkedIn', 'List the certificate under Licences and certifications to show the skills on your profile.'],
              ].map(([Icon, t, d]) => (
                <li key={t as string} className="flex gap-4 rounded-2xl border border-line bg-surface p-5">
                  <Icon size={24} className="mt-0.5 shrink-0 text-accent-text" />
                  <span>
                    <span className="block font-semibold">{t as string}</span>
                    <span className="mt-0.5 block text-ink-2">{d as string}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {audience.length > 0 && (
            <section aria-labelledby="who-h">
              <h2 id="who-h" className="text-2xl font-semibold tracking-tight">Who it is for</h2>
              <ul className="mt-6 space-y-3">
                {audience.map((a) => (
                  <li key={a} className="flex gap-3 text-lg leading-relaxed text-ink-2">
                    <UsersThree size={20} className="mt-1 shrink-0 text-accent-text" />
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {prereqs.length > 0 && (
            <section aria-labelledby="req-h">
              <h2 id="req-h" className="text-2xl font-semibold tracking-tight">Prerequisites</h2>
              <ul className="mt-4 space-y-2 text-lg text-ink-2">
                {prereqs.map((r) => (
                  <li key={r} className="flex gap-3">
                    <Check size={18} weight="bold" className="mt-1.5 shrink-0 text-accent-text" />
                    {r}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="cfaq-h">
            <h2 id="cfaq-h" className="text-2xl font-semibold tracking-tight">Questions about this course</h2>
            <dl className="mt-4 divide-y divide-line border-y border-line">
              {faq.map((f) => (
                <div key={f.q} className="py-4">
                  <dt className="font-medium">{f.q}</dt>
                  <dd className="mt-1.5 max-w-[64ch] leading-relaxed text-ink-2">
                    {f.a} {f.q === 'Can I cancel?' && <Link to="/cancellations-refund" className="text-accent-text underline underline-offset-4">Read the policy</Link>}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        <aside className="lg:sticky lg:top-40 lg:self-start">
          <div className="rounded-2xl border border-line bg-surface p-6 shadow-[0_24px_50px_-36px_rgba(12,35,64,0.5)]">
            <p className="text-sm text-muted">{c.price ? 'Course fee' : 'Price'}</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">{cad(c.price)}</p>
            <p className="mt-1 text-sm text-muted">{exam ? `CAD, before tax. ${examFeeSeparate(exam)}` : 'CAD, before tax'}</p>
            <ul className="mt-5 space-y-2.5 border-t border-line pt-5 text-[15px] text-ink-2">
              <li className="flex justify-between gap-3"><span>Length</span><span className="font-medium text-ink">{hoursLabel(c.hours)}</span></li>
              <li className="flex justify-between gap-3"><span>Level</span><span className="font-medium text-ink">{c.level}</span></li>
              <li className="flex justify-between gap-3"><span>Delivery</span><span className="font-medium text-ink">{c.delivery}</span></li>
              {intake && <li className="flex justify-between gap-3"><span>Next intake</span><span className="text-right font-medium text-ink">{intake.replace(/^\w+, /, '')}</span></li>}
              <li className="flex justify-between gap-3"><span>Schedule</span><span className="text-right font-medium text-ink">{selfPaced ? 'Your own pace' : intake ? SCHEDULE_SHORT : 'Set with your advisor'}</span></li>
              {letter && <li className="flex justify-between gap-3"><span>CIRO CE credits</span><span className="text-right font-medium text-ink">{ciro ? `${ciro.hours} hours · 20 PD credits` : '20 PD credits'}</span></li>}
              {exam && <li className="flex justify-between gap-3"><span>Prepares for</span><span className="text-right font-medium text-ink">{exam}</span></li>}
              {exam && (
                <li className="flex justify-between gap-3">
                  <span>Exam fee</span>
                  <span className="text-right font-medium text-ink">
                    Not included. Book and pay for {examCode(exam)} directly with{' '}
                    {examFeeLink(exam) ? <a href={examFeeLink(exam)!} target="_blank" rel="noopener noreferrer" className="text-accent-text underline underline-offset-4">{examBookWith(exam)}</a> : examBookWith(exam)}.
                  </span>
                </li>
              )}
            </ul>
            <EnrolButton course={c} className="mt-6 w-full" label={ciro ? 'Enrol individually' : undefined} />
            <LinkButton to={branch} variant="secondary" className="mt-2 w-full">
              {ciro ? 'Train your branch' : 'Train a team'}
            </LinkButton>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-sm text-muted">
              <EnvelopeSimple size={15} /> Questions? <span className="select-all text-ink-2">{HELP_EMAIL}</span>
            </p>
            <Link to="/how-to-enrol" className="mt-1 flex min-h-11 items-center justify-center gap-1.5 text-sm font-medium text-accent-text">
              How enrolment works <ArrowRight size={14} weight="bold" />
            </Link>
          </div>
        </aside>
      </Container>

      <div data-noprerender className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 py-3 pl-4 pr-24 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-muted">{c.name}</p>
            <p className="font-semibold tabular-nums">{cad(c.price)}</p>
          </div>
          <EnrolButton course={c} className="shrink-0" label={ciro ? 'Enrol' : undefined} />
        </div>
      </div>
      <div aria-hidden className="h-20 lg:hidden" />

      {related.length > 0 && (
        <section className="border-t border-line bg-surface py-16">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-tight">{ciro ? `More in ${ciro.program}` : `More in ${subject.category}`}</h2>
              <Link to={ciro ? '/ciro' : `/courses/subject/${subject.slug}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent-text">
                {ciro ? `All ${CIRO_SHORT} courses` : `All ${subject.category} courses`} <ArrowRight size={15} weight="bold" />
              </Link>
            </div>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <li key={r.slug}>
                  <CourseCard c={r} subjectName={ciro ? ciro.program : subject.category} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  )
}
