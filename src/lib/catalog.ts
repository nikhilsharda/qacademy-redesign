import { useSyncExternalStore } from 'react'
import snapshot from '../data/generated/catalog.json'
import { CIRO_COURSES, type CiroCourse } from '../data/ciro'
import { EXAMS } from '../data/exams'
import { TRACK_RANK } from '../data/tracks'

// Course catalogue. Starts from the bundled snapshot (instant render, offline fallback) and switches
// to live LMS data from /api/catalog once it loads. Both are produced by shared/curate.mjs.

export type Delivery = 'Self-paced' | 'Instructor-led'

export type Course = {
  slug: string
  name: string
  subject: string
  level: string
  hours: number | null
  price: number | null
  delivery: Delivery
  collections: string[]
  summary: string
  ciroCE: boolean
  /** Accrediting (CIRO) or certification body the course prepares for, if any. */
  body: string | null
  lmsId: number
  lmsSlug: string
  productId: string | null
  image?: string | null
}

export type CourseDetail = { about: string[]; highlights: string[]; benefits: string[]; requirements: string[]; audience: string; topics: string[] }

export type Category = { category: string; slug: string; description: string; careers: string[]; courses: Course[] }

type Raw = {
  subjects: { slug: string; name: string; description: string; careers: string[]; count: number }[]
  courses: (Omit<Course, 'ciroCE' | 'delivery'> & { ciro: boolean; delivery: string })[]
  source: string
}

export type CatalogState = {
  COURSES: Course[]
  CATALOG: Category[]
  TOTAL_COURSES: number
  source: 'snapshot' | 'lms'
  bySlug: (slug: string) => Category | undefined
  courseBySlug: (slug: string) => Course | undefined
}

// Catalogue order: career-track courses first, then IT subjects, then everything else.
const IT_FIRST = ['data-ai', 'cloud', 'cyber-security', 'programming', 'microsoft', 'business', 'sales-marketing', 'professional-skills', 'accounting', 'finance', 'design-automation', 'computer-fundamentals', 'computer-basics', 'healthcare', 'blockchain', 'workplace-skills']
const pos = (s: string) => (IT_FIRST.indexOf(s) + 1 || 99)
export const subjectOrder = (a: string, b: string) => pos(a) - pos(b)
export const recommended = (a: Course, b: Course) => (TRACK_RANK.get(a.slug) ?? 999) - (TRACK_RANK.get(b.slug) ?? 999) || subjectOrder(a.subject, b.subject) || a.name.localeCompare(b.name)

function build(raw: Raw, source: CatalogState['source']): CatalogState {
  const COURSES: Course[] = raw.courses.map(({ ciro, ...c }) => ({
    ...c,
    delivery: c.delivery as Delivery,
    ciroCE: ciro,
    body: c.body ?? (EXAMS[c.slug]?.startsWith('Microsoft') ? 'Microsoft' : null),
  }))
  const CATALOG: Category[] = [...raw.subjects].sort((a, b) => subjectOrder(a.slug, b.slug)).map((s) => ({
    category: s.name,
    slug: s.slug,
    description: s.description,
    careers: s.careers,
    courses: COURSES.filter((c) => c.subject === s.slug),
  }))
  return {
    COURSES,
    CATALOG,
    TOTAL_COURSES: COURSES.length,
    source,
    bySlug: (slug) => CATALOG.find((c) => c.slug === slug),
    courseBySlug: (slug) => COURSES.find((c) => c.slug === slug),
  }
}

let state = build(snapshot as Raw, 'snapshot')
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Load live LMS data once per visit. Keeps the snapshot if the API is unavailable. */
let started = false
export function startLiveCatalog() {
  if (started || import.meta.env.MODE === 'artifact') return
  started = true
  fetch('/api/catalog')
    .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
    .then((raw: Raw | null) => {
      if (!raw?.courses?.length) return
      state = build(raw, 'lms')
      listeners.forEach((l) => l())
    })
    .catch(() => {})
}

export const useCatalog = () => useSyncExternalStore(subscribe, () => state)
export const getCatalog = () => state

type CourseDetailResponse = { id: number; price: number | null; image?: string | null; content: CourseDetail }
const details = new Map<number, Promise<CourseDetail | undefined>>()
export function loadCourseDetail(course: Pick<Course, 'lmsId' | 'slug'>) {
  const cached = details.get(course.lmsId)
  if (cached) return cached

  const request = fetch(`/api/catalog?part=details&id=${course.lmsId}`)
    .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() as Promise<CourseDetailResponse> : Promise.reject()))
    .then((result) => {
      if (result.id !== course.lmsId) throw new Error(`Course detail ID mismatch: expected ${course.lmsId}, received ${result.id}`)
      return result.content
    })
    .catch(() => import('../data/generated/course-details.json').then((m) => (m.default as Record<string, CourseDetail>)[course.slug]))
  details.set(course.lmsId, request)
  return request
}

// ---------- formatting and helpers ----------
export const cad = (n: number | null) =>
  // A price of 0 in the LMS is not confirmed as free (Tejal, 30 Nov), so it shows as on request.
  n == null || n === 0
    ? 'On request'
    : new Intl.NumberFormat('en-CA', {
        style: 'currency',
        currency: 'CAD',
        minimumFractionDigits: Number.isInteger(n) ? 0 : 2,
        maximumFractionDigits: 2,
      }).format(n)

export const hoursLabel = (h: number | null) => (h ? `${Number.isInteger(h) ? h : h.toFixed(1)} hours` : 'Flexible length')

export const fromPrice = (c: Category) => {
  const paid = c.courses.flatMap((x) => (x.price ? [x.price] : []))
  return paid.length ? Math.min(...paid) : null
}

export const firstSentence = (s: string) => (s.match(/^.*?\.(\s|$)/)?.[0] ?? s).trim()

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')
const CIRO_BY_NAME = new Map(CIRO_COURSES.map((c) => [norm(c.name), c]))
export const ciroFor = (c: Pick<Course, 'name'>): CiroCourse | undefined => CIRO_BY_NAME.get(norm(c.name))
export const coursePath = (c: Pick<Course, 'slug'>) => `/courses/${c.slug}`
export const courseForCiro = (c: CiroCourse, courses = state.COURSES) => courses.find((x) => norm(x.name) === norm(c.name))
export const ciroPath = (c: CiroCourse, courses = state.COURSES) => {
  const m = courseForCiro(c, courses)
  return m ? coursePath(m) : '/ciro'
}
export const priceOf = (name: string, courses = state.COURSES) => courses.find((c) => norm(c.name) === norm(name))?.price ?? null

export const BODIES = ['CIRO', 'Microsoft', 'AWS', 'CompTIA', 'EC-Council', '(ISC)²'] as const
/** Vendor exam wording: always and only "Prepares for". */
export const bodyLabel = (c: Pick<Course, 'body'>) => (c.body && c.body !== 'CIRO' ? `Prepares for ${c.body} exam` : null)

/** Subjects kept for employer clients in the catalogue, but off the home page. */
export const OFF_HOME = new Set(['healthcare', 'blockchain', 'workplace-skills', 'computer-basics', 'computer-fundamentals'])

export const COLLECTIONS = ['Trending', 'Corporate', 'Self Paced', 'Worksafe'] as const
export const LEVELS = ['Beginner', 'Intermediate', 'Expert', 'All levels'] as const
export const DELIVERY: Record<Delivery, string> = {
  'Self-paced': 'Self-paced online. Start any time and study at your own pace, with instructor support.',
  'Instructor-led': 'Live online with an instructor. Group and one-on-one options.',
}
