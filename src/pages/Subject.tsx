import { Navigate, useParams } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { Breadcrumbs, Container, LinkButton, Reveal } from '../components/ui'
import { CourseCard, SubjectCard } from '../components/cards'
import { SUBJECT_ICONS, SUBJECT_TONES } from '../components/cardTheme'
import { cad, fromPrice, recommended, useCatalog } from '../lib/catalog'
import { useMeta } from '../lib/meta'

export default function Subject() {
  const { subject = '' } = useParams()
  const { CATALOG, bySlug } = useCatalog()
  const s = bySlug(subject)
  useMeta(s ? `${s.category} Courses` : 'Courses', s?.description)
  if (!s) return <Navigate to="/courses" replace />
  const Icon = SUBJECT_ICONS[s.slug]
  const from = fromPrice(s)
  const totalHours = s.courses.reduce((n, c) => n + (c.hours ?? 0), 0)
  const others = CATALOG.filter((c) => c.slug !== s.slug).slice(0, 4)

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-surface pb-14 pt-44 sm:pt-48">
        <Container className="grid items-end gap-10 lg:grid-cols-[1.2fr_1fr]">
          <Reveal>
            <Breadcrumbs items={[{ label: 'Courses', to: '/courses' }, { label: s.category }]} />
            <p className="mt-6 inline-flex items-center gap-2 text-[15px] font-medium text-accent-text">
              {Icon && <Icon size={20} weight="duotone" />} Subject area
            </p>
            <h1 className="mt-3 text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl">{s.category}</h1>
            <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-ink-2">{s.description}</p>
            <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
              {[
                ['Starting from', from ? cad(from) : 'On request'],
                ['Hours of content', totalHours ? `${Math.round(totalHours)}` : 'Varies'],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-muted">{k}</dt>
                  <dd className="mt-1 text-2xl font-semibold tabular-nums">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={0.08} className="hidden lg:block">
            <div className="relative isolate flex aspect-[3/2] items-end overflow-hidden rounded-2xl p-7 text-white" style={{ background: SUBJECT_TONES[s.slug] ?? '#2a3858' }}>
              <div className="absolute inset-0 -z-10 opacity-[0.14] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:28px_28px]" />
              {Icon && <Icon weight="duotone" className="absolute right-6 top-6 -z-10 size-40 text-white/20" />}
              <p className="text-sm font-semibold uppercase tracking-[0.08em] text-white/80">{s.category}</p>
            </div>
          </Reveal>
        </Container>
      </section>

      {s.careers.length > 0 && (
        <section className="border-b border-line py-8">
          <Container className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <h2 className="shrink-0 text-sm font-semibold text-muted">Roles this prepares you for</h2>
            <ul className="flex flex-wrap gap-2">
              {s.careers.map((r) => (
                <li key={r} className="rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm text-ink-2">
                  {r}
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      <Container className="py-14 sm:py-20">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...s.courses].sort(recommended).map((c) => (
            <li key={c.slug}>
              <CourseCard c={c} />
            </li>
          ))}
        </ul>
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl bg-accent-soft p-8 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Not sure which level to start at?</h2>
            <p className="mt-2 max-w-[56ch] text-ink-2">An advisor can assess your current skills and recommend the right course and format.</p>
          </div>
          <LinkButton to={`/contact-us?program=${encodeURIComponent(s.category)}`}>
            Talk to an advisor <ArrowRight size={16} weight="bold" />
          </LinkButton>
        </div>
      </Container>

      <section className="border-t border-line bg-surface py-16">
        <Container>
          <h2 className="text-2xl font-semibold tracking-tight">Explore other subjects</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((o) => (
              <SubjectCard key={o.slug} s={o} />
            ))}
          </div>
        </Container>
      </section>
    </>
  )
}
