import { IMG } from '../lib/images'
import { ArrowRight } from '@phosphor-icons/react'
import { Container, LinkButton, PageHeader, Reveal, SectionHeading } from '../components/ui'
import { CONTACT } from '../data/site'
import { FEATURED_INSTRUCTORS } from '../data/people'
import { InstructorCard } from '../components/cards'
import { useMeta } from '../lib/meta'

export default function About() {
  useMeta('About Us', 'Q Academy is a technology-based learning institution incorporated in British Columbia in 2015.')
  return (
    <>
      <PageHeader
        title="Lifelong learning, live and self-paced"
        eyebrow="About Q Academy"
        intro="Technology-based education, corporate training and skills development, with customized courses for learners everywhere. Incorporated in British Columbia in 2015."
      />

      <section className="py-24">
        <Container className="grid items-start gap-12 lg:grid-cols-[1.1fr_1fr]">
          <Reveal>
            <div className="overflow-hidden rounded-2xl">
              <img src={IMG.team} alt="Learners joining hands at the end of a group session" className="aspect-[3/2] w-full object-cover" loading="lazy" />
            </div>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Our story</h2>
            <div className="mt-6 space-y-5 text-lg leading-relaxed text-ink-2">
              <p>
                Q Academy was incorporated in British Columbia in 2015 to help working professionals learn new skills without being limited by where they live.
              </p>
              <p>
                We teach coding and web development, Microsoft applications, computer fundamentals, graphic design, data, cloud, cyber security and finance, to
                adult learners and working professionals. Training runs online, either self-paced or live online, as courses, boot camps, short specialty courses and certificate programs, through
                our own learning management system.
              </p>
              <p>Every course is led by instructors with real professional experience, and can be customized to the learner or the team.</p>
            </div>
          </Reveal>
        </Container>
      </section>

      <section className="border-t border-line bg-surface-2 py-24">
        <Container className="grid gap-4 md:grid-cols-2">
          {[
            {
              label: 'Our vision',
              body: 'To become a global leader in technology-based learning, changing how education is delivered and accessed, and helping learners of every age and background reach their full potential.',
            },
            {
              label: 'Our mission',
              body: 'To build an engaging, interactive and personal learning platform that meets each learner’s needs, because learning is lifelong and skills have to keep up with a changing world.',
            },
          ].map((v, i) => (
            <Reveal key={v.label} delay={i * 0.06} className="h-full">
              <div className="h-full rounded-2xl border border-line bg-surface p-8 sm:p-10">
                <h2 className="text-sm font-semibold text-accent-text">{v.label}</h2>
                <p className="mt-4 text-2xl font-medium leading-snug tracking-tight text-balance">{v.body}</p>
              </div>
            </Reveal>
          ))}
        </Container>
      </section>

      <section id="instructors" className="scroll-mt-40 border-y border-line bg-surface py-24">
        <Container>
          <SectionHeading
            title="Our instructors"
            intro="Practitioners first. Each one has run a business, trained public bodies or worked in the field they teach."
            action={
              <LinkButton to="/instructors" variant="ghost">
                All instructors <ArrowRight size={16} weight="bold" />
              </LinkButton>
            }
          />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {FEATURED_INSTRUCTORS.map((p) => (
              <li key={p.slug}>
                <InstructorCard p={p} detailed />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="py-24">
        <Container className="grid gap-10 md:grid-cols-3">
          <div>
            <h2 className="text-sm font-semibold text-muted">How we teach</h2>
            <p className="mt-3 text-xl font-semibold leading-snug">Online, self-paced or live online</p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-muted">Corporate office</h2>
            <p className="mt-3 text-xl font-semibold leading-snug">{CONTACT.office.join(', ')}</p>
          </div>
          <div className="flex items-start md:justify-end">
            <LinkButton to="/contact-us">
              Talk to an advisor <ArrowRight size={16} weight="bold" />
            </LinkButton>
          </div>
        </Container>
      </section>
    </>
  )
}
