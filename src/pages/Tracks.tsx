import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { Breadcrumbs, Container, LinkButton, PageHeader } from '../components/ui'
import { CourseCard } from '../components/cards'
import { TrackCard, TRACK_LOOK } from '../components/TrackCard'
import EnquiryForm from '../components/EnquiryForm'
import { START_HERE, TRACKS, trackBySlug } from '../data/tracks'
import { EXAMS, examFeeSeparate, examPrepares } from '../data/exams'
import { cad, coursePath, hoursLabel, useCatalog } from '../lib/catalog'
import { useMeta } from '../lib/meta'

export default function Tracks() {
  useMeta('Career Tracks', 'Four online career tracks from Q Academy: Data Analyst, Data Engineering, Cloud Fundamentals and AI at Work.')
  return (
    <>
      <PageHeader eyebrow="Career tracks" title="Choose a direction, then take it one course at a time" intro="Each track lists a few courses in the order to take them. All courses run online, and you can enrol in one at a time." />
      <Container className="py-16">
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {TRACKS.map((t) => (
            <li key={t.slug}><TrackCard t={t} /></li>
          ))}
        </ul>
        <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-2xl bg-accent-soft p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">New to tech?</h2>
            <p className="mt-2 max-w-[56ch] text-ink-2">See one beginner course for each direction before you pick a track.</p>
          </div>
          <LinkButton to="/start-here">Start here <ArrowRight size={16} weight="bold" /></LinkButton>
        </div>
        <p className="mt-8 text-ink-2">
          Work in financial services? <Link to="/ciro" className="font-medium text-accent-text underline underline-offset-4">See the finance track</Link>.
        </p>
      </Container>
    </>
  )
}

/** Landing page for one track. Suitable for ads: one subject, ordered courses, one form. */
export function TrackPage() {
  const { slug = '' } = useParams()
  const t = trackBySlug(slug)
  const { COURSES, CATALOG } = useCatalog()
  useMeta(t ? `${t.name} Track` : 'Career Tracks', t ? `${t.name}: ${t.intro}` : undefined)
  if (!t) return <Navigate to="/career-tracks" replace />
  const { Icon, bg } = TRACK_LOOK[t.icon]
  const list = t.courses.flatMap((s) => COURSES.find((c) => c.slug === s) ?? [])
  return (
    <>
      <section className="relative overflow-hidden pb-14 pt-44 text-white sm:pb-20 sm:pt-52" style={{ background: bg }}>
        <Icon weight="duotone" className="pointer-events-none absolute -right-8 bottom-0 size-72 text-white/10 sm:size-[26rem]" aria-hidden />
        <Container className="relative">
          <p className="text-[15px] font-semibold text-white/85"><Link to="/career-tracks" className="hover:underline">Career tracks</Link></p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-6xl">{t.name}</h1>
          <p className="mt-3 text-xl text-white/90">{t.tagline}</p>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-white/90">{t.intro}</p>
          <ul className="mt-7 flex flex-wrap gap-2">
            {t.skills.map((k) => <li key={k} className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium">{k}</li>)}
          </ul>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            {list[0] && <Link to={coursePath(list[0])} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 font-semibold text-[#0c2340]">Start with the first course <ArrowRight size={16} weight="bold" /></Link>}
            <a href="#advisor" className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/40 px-6 font-semibold hover:bg-white/10">Talk to an advisor</a>
          </div>
        </Container>
      </section>
      <Container className="py-16 sm:py-20">
        <h2 className="text-3xl font-semibold tracking-tight">The courses, in order</h2>
        <p className="mt-2 text-ink-2">Prices are in Canadian dollars, before tax. Exam fees are not part of the course fee.</p>
        <ol className="mt-8 space-y-4">
          {list.map((c, i) => (
            <li key={c.slug}>
              <Link to={coursePath(c)} className="group grid gap-4 rounded-2xl border border-line bg-surface p-5 hover:border-accent/60 sm:grid-cols-[3rem_1fr_auto] sm:items-center sm:p-6">
                <span className="flex size-11 items-center justify-center rounded-full text-lg font-semibold text-white" style={{ background: bg }}>{i + 1}</span>
                <span>
                  <span className="block text-lg font-semibold group-hover:text-accent-text">{c.name}</span>
                  <span className="mt-1 block text-ink-2">{[c.level, c.delivery, hoursLabel(c.hours)].join(', ')}</span>
                  {EXAMS[c.slug] && <span className="mt-1 block text-sm text-ink-2">{examPrepares(EXAMS[c.slug])} {examFeeSeparate(EXAMS[c.slug])}</span>}
                </span>
                <span className="flex items-center gap-3 font-semibold tabular-nums">{cad(c.price)} <ArrowRight size={18} weight="bold" className="text-accent-text" /></span>
              </Link>
            </li>
          ))}
        </ol>
      </Container>
      <section id="advisor" className="scroll-mt-36 border-t border-line bg-surface py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-balance">Not sure where you fit?</h2>
            <p className="mt-4 max-w-[42ch] text-lg leading-relaxed text-ink-2">Tell us what you do today and what you want to do next. An advisor will suggest a starting point and confirm dates and price.</p>
          </div>
          <EnquiryForm course={`${t.name} track`} defaultProgram={CATALOG.find((s) => s.slug === list[0]?.subject)?.category ?? ''} />
        </Container>
      </section>
    </>
  )
}

export function StartHere() {
  useMeta('New to Tech? Start Here', 'Changing careers into tech? See one beginner course for data, cloud, cyber security and AI, and how to choose between them.')
  const { COURSES, CATALOG } = useCatalog()
  const picks = START_HERE.flatMap((p) => {
    const c = COURSES.find((x) => x.slug === p.slug)
    return c ? [{ ...p, c }] : []
  })
  return (
    <>
      <PageHeader eyebrow="Start here" title="New to tech? Start here" intro="You do not need a technical background. Pick the direction that sounds most like you, take one beginner course, then decide whether to go further.">
        <div className="mt-6"><Breadcrumbs items={[{ label: 'Career tracks', to: '/career-tracks' }, { label: 'Start here' }]} /></div>
      </PageHeader>
      <Container className="py-16">
        <h2 className="text-3xl font-semibold tracking-tight">Choose one first course</h2>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {picks.map(({ c, why }) => (
            <li key={c.slug} className="flex flex-col gap-3">
              <p className="min-h-[3rem] font-medium leading-snug">{why}</p>
              <div className="flex-1"><CourseCard c={c} subjectName={CATALOG.find((s) => s.slug === c.subject)?.category} /></div>
            </li>
          ))}
        </ul>
        <h2 className="mt-20 text-3xl font-semibold tracking-tight">Then follow a track</h2>
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {TRACKS.map((t) => <li key={t.slug}><TrackCard t={t} /></li>)}
        </ul>
        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <LinkButton to="/contact-us">Talk to an advisor</LinkButton>
          <LinkButton to="/how-to-enrol" variant="secondary">How to enrol</LinkButton>
        </div>
      </Container>
    </>
  )
}
