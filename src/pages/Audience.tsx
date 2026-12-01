import { ArrowRight, CheckCircle } from '@phosphor-icons/react'
import { Container, LinkButton, PageHeader, Reveal, SectionHeading } from '../components/ui'
import { CourseCard, SubjectCard } from '../components/cards'
import { useCatalog } from '../lib/catalog'
import { useMeta } from '../lib/meta'
import Reviews from '../components/Reviews'

type Kind = 'individuals' | 'universities'

const CONTENT: Record<Kind, { meta: string; eyebrow: string; title: string; intro: string; points: string[]; collection: string; cta: string; program: string; image: string }> = {
  individuals: {
    meta: 'Courses for Individuals',
    eyebrow: 'For individuals',
    title: 'Start your journey as a learner',
    intro:
      'Sales, project management, business intelligence, marketing, data analytics, finance and artificial intelligence courses, built around in-demand skills and open to learners anywhere.',
    points: ['Start at beginner level or build on what you know', 'Self-paced or live online formats', 'Instructors who support you through the course', 'Introductory courses in cyber security, AI, big data and more'],
    collection: 'Self Paced',
    cta: 'Talk to an advisor',
    program: 'Computer Fundamentals',
    image: '/media/site/home-banner_1.jpg',
  },
  universities: {
    meta: 'Courses for Universities and Colleges',
    eyebrow: 'For universities and colleges',
    title: 'Industry-ready programs for your students',
    intro:
      'Certificate courses and boot camps that add practical, job-ready skills to your programs, delivered by experienced instructors through our learning management system.',
    points: ['Programming, data, cloud and cyber security tracks', 'Foundation courses for first-year students', 'Content aligned with what employers hire for', 'Delivery live online or self-paced'],
    collection: 'Trending',
    cta: 'Partner with us',
    program: 'Partnership',
    image: '/media/site/home-banner_2.jpg',
  },
}

export default function Audience({ kind }: { kind: Kind }) {
  const c = CONTENT[kind]
  const { CATALOG, COURSES } = useCatalog()
  useMeta(c.meta, c.intro)
  const featured = COURSES.filter((x) => x.collections.includes(c.collection)).slice(0, 8)
  const subjects = kind === 'universities' ? CATALOG.filter((s) => ['programming', 'data-ai', 'cloud', 'cyber-security'].includes(s.slug)) : CATALOG.filter((s) => ['microsoft', 'data-ai', 'business', 'finance'].includes(s.slug))

  return (
    <>
      <PageHeader eyebrow={c.eyebrow} title={c.title} intro={c.intro}>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <LinkButton to="/courses">
            Browse all courses <ArrowRight size={16} weight="bold" />
          </LinkButton>
          <LinkButton to={`/contact-us?program=${encodeURIComponent(c.program)}`} variant="secondary">
            {c.cta}
          </LinkButton>
        </div>
      </PageHeader>

      <section className="py-16 sm:py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-line">
              <img src={c.image} alt="" className="aspect-[16/10] w-full object-cover" />
            </div>
          </Reveal>
          <ul className="grid gap-3 sm:grid-cols-2">
            {c.points.map((p) => (
              <li key={p} className="flex gap-3 rounded-2xl border border-line bg-surface p-5 leading-relaxed">
                <CheckCircle size={22} weight="fill" className="mt-0.5 shrink-0 text-accent" />
                {p}
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="border-t border-line bg-surface py-16 sm:py-20">
        <Container>
          <SectionHeading title="Popular subjects" />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {subjects.map((s) => (
              <SubjectCard key={s.slug} s={s} />
            ))}
          </div>
        </Container>
      </section>

      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading title={kind === 'individuals' ? 'Self-paced courses' : 'Trending programs'} action={<LinkButton to={`/courses?collection=${encodeURIComponent(c.collection)}`} variant="ghost">See all <ArrowRight size={16} weight="bold" /></LinkButton>} />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((x) => (
              <li key={x.slug}>
                <CourseCard c={x} />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {kind === 'individuals' && <Reviews />}

    </>
  )
}
