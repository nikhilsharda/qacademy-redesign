import { useEffect, useMemo, useState } from 'react'
import { track } from '../lib/analytics'
import { useSearchParams } from 'react-router-dom'
import { MagnifyingGlass, X, SealCheck, SlidersHorizontal } from '@phosphor-icons/react'
import { Container, PageHeader } from '../components/ui'
import { CourseCard } from '../components/cards'
import { BODIES, COLLECTIONS, LEVELS, useCatalog } from '../lib/catalog'
import { CIRO_LABEL } from '../data/ciro'
import { useMeta } from '../lib/meta'

const LENGTHS = [
  { id: 'short', label: 'Under 20 hours', test: (h: number) => h < 20 },
  { id: 'mid', label: '20 to 60 hours', test: (h: number) => h >= 20 && h <= 60 },
  { id: 'long', label: 'Over 60 hours', test: (h: number) => h > 60 },
]
const SORTS = [
  { id: 'subject', label: 'Subject' },
  { id: 'price', label: 'Price, low to high' },
  { id: 'hours', label: 'Shortest first' },
  { id: 'name', label: 'Name, A to Z' },
]
const PAGE = 24

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors ${
        on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-ink-2 hover:border-ink-2/40 hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

export default function Courses() {
  const { CATALOG, COURSES } = useCatalog()
  const SUBJECT_NAME = useMemo(() => Object.fromEntries(CATALOG.map((c) => [c.slug, c.category])), [CATALOG])
  useMeta('Courses and Prices', `Browse Q Academy courses with hours, levels, delivery and prices in Canadian dollars.`)
  const [params, setParams] = useSearchParams()
  const [limit, setLimit] = useState(PAGE)
  const q = params.get('q') ?? ''
  // Typing stays local and instant; the URL catches up after a pause (avoids dropped characters).
  const [draft, setDraft] = useState(q)
  useEffect(() => {
    if (draft === q) return
    const t = setTimeout(() => {
      set('q', draft)
      if (draft.trim().length > 1) track('search', { search_term: draft.trim() })
    }, 300)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draft])
  useEffect(() => setDraft(q), [q])
  // The header search icon links here with ?search=1: focus the box, then drop the flag.
  useEffect(() => {
    if (params.get('search') !== '1') return
    document.getElementById('course-search')?.focus()
    set('search', '')
  }, [params])
  const delivery = params.get('delivery') ?? ''
  const body = params.get('body') ?? ''
  const subject = params.get('subject') ?? ''
  const level = params.get('level') ?? ''
  const collection = params.get('collection') ?? ''
  const length = params.get('length') ?? ''
  const ciro = params.get('ciro') === '1'
  const sort = params.get('sort') ?? 'subject'

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
    setLimit(PAGE)
  }

  const results = useMemo(() => {
    const needle = (draft || q).trim().toLowerCase()
    const lenTest = LENGTHS.find((l) => l.id === length)?.test
    const list = COURSES.filter(
      (c) =>
        (!delivery || c.delivery === delivery) &&
        (!body || c.body === body) &&
        (!needle || c.name.toLowerCase().includes(needle) || (SUBJECT_NAME[c.subject] ?? '').toLowerCase().includes(needle) || c.summary.toLowerCase().includes(needle)) &&
        (!subject || c.subject === subject) &&
        (!level || c.level === level) &&
        (!collection || c.collections.includes(collection)) &&
        (!lenTest || (c.hours != null && lenTest(c.hours))) &&
        (!ciro || c.ciroCE),
    )
    const order = CATALOG.map((c) => c.slug)
    return [...list].sort((a, b) => {
      if (sort === 'price') return (a.price ?? Infinity) - (b.price ?? Infinity)
      if (sort === 'hours') return (a.hours ?? Infinity) - (b.hours ?? Infinity)
      if (sort === 'name') return a.name.localeCompare(b.name)
      return order.indexOf(a.subject) - order.indexOf(b.subject) || a.name.localeCompare(b.name)
    })
  }, [COURSES, CATALOG, SUBJECT_NAME, q, subject, level, collection, length, ciro, sort, delivery, body])

  const filtering = Boolean(q || subject || level || collection || length || ciro || delivery || body)

  return (
    <>
      <PageHeader
        eyebrow="Course catalogue"
        title="Find the course that fits your goal"
        intro={`Courses from computer basics to ${CIRO_LABEL} finance. Prices are in Canadian dollars, before tax.`}
      />

      <div className="sticky top-[8.5rem] z-30 border-b border-line bg-bg/90 backdrop-blur-md">
        <Container className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center">
          <label className="relative block lg:w-80">
            <span className="sr-only">Search courses</span>
            <MagnifyingGlass size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="course-search"
              type="search"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Search courses, e.g. Excel or AWS"
              className="min-h-11 w-full rounded-full border border-line bg-surface pl-11 pr-4 text-[15px] outline-none placeholder:text-muted focus:border-accent"
            />
          </label>
          <div className="flex flex-wrap gap-2">
            <label className="relative">
              <span className="sr-only">Subject</span>
              <select
                id="course-subject"
                value={subject}
                onChange={(e) => set('subject', e.target.value)}
                className="min-h-10 appearance-none rounded-full border border-line bg-surface pl-4 pr-9 text-sm font-medium text-ink-2 outline-none focus:border-accent"
              >
                <option value="">All subjects</option>
                {CATALOG.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.category} ({c.courses.length})
                  </option>
                ))}
              </select>
              <SlidersHorizontal size={14} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted" />
            </label>
            <label className="relative">
              <span className="sr-only">Sort by</span>
              <select
                id="course-sort"
                value={sort}
                onChange={(e) => set('sort', e.target.value === 'subject' ? '' : e.target.value)}
                className="min-h-10 appearance-none rounded-full border border-line bg-surface pl-4 pr-9 text-sm font-medium text-ink-2 outline-none focus:border-accent"
              >
                {SORTS.map((s) => (
                  <option key={s.id} value={s.id}>
                    Sort: {s.label}
                  </option>
                ))}
              </select>
            </label>
            <Chip on={ciro} onClick={() => set('ciro', ciro ? '' : '1')}>
              <SealCheck size={15} weight={ciro ? 'fill' : 'regular'} /> {CIRO_LABEL}
            </Chip>
          </div>
        </Container>
        <Container className="flex gap-2 overflow-x-auto pb-4 [scrollbar-width:none]">
          {BODIES.filter((b) => b !== 'CIRO').map((b) => (
            <Chip key={b} on={body === b} onClick={() => set('body', body === b ? '' : b)}>
              {b}
            </Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-line" aria-hidden />
          {(['Instructor-led', 'Self-paced'] as const).map((d) => (
            <Chip key={d} on={delivery === d} onClick={() => set('delivery', delivery === d ? '' : d)}>
              {d}
            </Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-line" aria-hidden />
          {LEVELS.map((l) => (
            <Chip key={l} on={level === l} onClick={() => set('level', level === l ? '' : l)}>
              {l}
            </Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-line" aria-hidden />
          {LENGTHS.map((l) => (
            <Chip key={l.id} on={length === l.id} onClick={() => set('length', length === l.id ? '' : l.id)}>
              {l.label}
            </Chip>
          ))}
          <span className="mx-1 w-px shrink-0 bg-line" aria-hidden />
          {COLLECTIONS.map((c) => (
            <Chip key={c} on={collection === c} onClick={() => set('collection', collection === c ? '' : c)}>
              {c}
            </Chip>
          ))}
        </Container>
      </div>

      <Container className="py-10 sm:py-14">
        <div className="mb-8 flex items-center justify-between gap-4 text-sm text-muted" aria-live="polite">
          <p>
            Showing {Math.min(limit, results.length)} of {results.length} {results.length === 1 ? 'course' : 'courses'}
          </p>
          {filtering && (
            <button onClick={() => setParams(new URLSearchParams(), { replace: true })} className="inline-flex min-h-11 items-center gap-1 font-medium text-accent-text">
              <X size={14} weight="bold" /> Clear filters
            </button>
          )}
        </div>

        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
            <h2 className="text-xl font-semibold">No courses match those filters.</h2>
            <p className="mx-auto mt-2 max-w-[44ch] leading-relaxed text-ink-2">Try a shorter search, remove a filter, or talk to an advisor about a custom program.</p>
            <button onClick={() => setParams(new URLSearchParams(), { replace: true })} className="mt-6 inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-on-accent">
              Show all courses
            </button>
          </div>
        ) : (
          <>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.slice(0, limit).map((c) => (
                <li key={c.slug}>
                  <CourseCard c={c} subjectName={SUBJECT_NAME[c.subject]} />
                </li>
              ))}
            </ul>
            {limit < results.length && (
              <div className="mt-12 text-center">
                <button
                  onClick={() => setLimit((l) => l + PAGE)}
                  className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-6 font-semibold text-ink hover:border-ink-2/40"
                >
                  Show {Math.min(PAGE, results.length - limit)} more
                </button>
              </div>
            )}
          </>
        )}
      </Container>
    </>
  )
}
