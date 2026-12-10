import { useState } from 'react'
import { ArrowRight, MagnifyingGlass } from '@phosphor-icons/react'
import { Container, LinkButton, PageHeader, Reveal } from '../components/ui'
import { InstructorCard } from '../components/cards'
import { FEATURED_INSTRUCTORS, INSTRUCTORS } from '../data/people'
import { useMeta } from '../lib/meta'

export default function Instructors() {
  useMeta('Our Instructors', 'Meet the Q Academy instructors: practitioners in design, Microsoft Office, business, marketing and animation.')
  const [q, setQ] = useState('')
  const match = (p: (typeof INSTRUCTORS)[number]) => !q || `${p.name} ${p.focus} ${p.credential}`.toLowerCase().includes(q.toLowerCase())
  const others = INSTRUCTORS.filter((p) => !FEATURED_INSTRUCTORS.includes(p))
  // Master Instructors get photo cards; everyone else is listed without a photo (Appendix G).
  const rest = others.filter(match)

  return (
    <>
      <PageHeader
        eyebrow="Our instructors"
        title="Taught by people who have done the work"
        intro={`Instructors and trainers across design, Microsoft Office, business, marketing and animation.`}
      />

      <section className="py-16 sm:py-20">
        <Container>
          <Reveal>
            <h2 className="text-2xl font-semibold tracking-tight">Master instructors</h2>
          </Reveal>
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {FEATURED_INSTRUCTORS.map((p, i) => (
              <li key={p.slug}>
                <Reveal delay={i * 0.04} className="h-full">
                  <InstructorCard p={p} detailed />
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {others.length > 0 && (
      <section className="border-t border-line bg-surface py-16 sm:py-20">
        <Container>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <h2 className="text-2xl font-semibold tracking-tight">Trainers and subject specialists</h2>
            <label className="relative block sm:w-72">
              <span className="sr-only">Search instructors</span>
              <MagnifyingGlass size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
              <input
                id="instructor-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by name or subject"
                className="min-h-11 w-full rounded-full border border-line bg-bg pl-11 pr-4 text-[15px] outline-none placeholder:text-muted focus:border-accent"
              />
            </label>
          </div>
          {rest.length > 0 && (
            <>
              <ul className="mt-8 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((p) => (
                  <li key={p.slug} className="border-b border-line py-3.5">
                    <p className="font-semibold leading-snug">{p.name}</p>
                    <p className="mt-0.5 text-sm text-muted">{p.credential} · {p.years} years</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-2">{p.focus}</p>
                  </li>
                ))}
              </ul>
            </>
          )}
          {rest.length === 0 && <p className="mt-8 text-ink-2">No instructors match that search.</p>}
        </Container>
      </section>
      )}

      <section className="py-16">
        <Container className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-accent-soft p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">Teach with Q Academy</h2>
            <p className="mt-2 max-w-[56ch] text-ink-2">Bring your expertise in a subject, instructional design or online teaching to learners across Canada.</p>
          </div>
          <LinkButton to="/become-an-instructor">
            Become an instructor <ArrowRight size={16} weight="bold" />
          </LinkButton>
        </Container>
      </section>
    </>
  )
}
