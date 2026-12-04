import { IMG } from '../lib/images'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import {
  ArrowRight, Plus, Minus, ChalkboardTeacher, ChartLineUp, CalendarCheck, Translate, Buildings, SealCheck,
} from '@phosphor-icons/react'
import { Container, LinkButton, Reveal, SectionHeading } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'
import StackingCards, { StackingCardItem } from '../components/StackingCards'
import Reviews from '../components/Reviews'
import { courseForCiro, OFF_HOME, useCatalog } from '../lib/catalog'
import { CLIENT_LOGOS, FAQ } from '../data/site'
import { TRACKS, TRACK_RANK } from '../data/tracks'
import { TrackCard } from '../components/TrackCard'
import { useMeta } from '../lib/meta'
import { FEATURED_INSTRUCTORS } from '../data/people'
import { usePosts } from '../lib/blog'
import { CiroCard, CIRO_GOLD, CIRO_NAVY, CourseCard, InstructorCard, PostCard, SubjectCard } from '../components/cards'
import { CIRO_COURSES, CIRO_LABEL, CIRO_PROGRAMS } from '../data/ciro'


function Hero() {
  const reduce = useReducedMotion()
  const ease = [0.16, 1, 0.3, 1] as const
  return (
    <section className="relative overflow-hidden pt-40 sm:pt-44">
      <Container className="grid min-h-[calc(100dvh-11rem)] grid-cols-1 items-center gap-10 pb-16 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-12">
        <motion.div initial={reduce ? false : { y: 16 }} animate={{ y: 0 }} transition={{ duration: 0.8, ease }}>
          <p className="text-[15px] font-medium text-accent-text">Online training in Canada since 2015</p>
          <h1 className="mt-5 text-[2.6rem] font-semibold leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
            Build job-ready IT, data and cloud skills, online.
          </h1>
          <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-ink-2">
            Live online and self-paced courses in IT, data, cloud, cyber security and Microsoft, with clear career tracks to follow.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <LinkButton to="/courses">
              Browse courses <ArrowRight size={16} weight="bold" />
            </LinkButton>
            <LinkButton to="/contact-us" variant="secondary">
              Talk to an advisor
            </LinkButton>
          </div>
          <Link
            to="/start-here"
            className="group mt-8 inline-flex max-w-full items-center gap-3 rounded-full border border-line bg-surface py-1.5 pl-1.5 pr-4 text-[15px] shadow-sm hover:border-accent/60"
          >
            <span className="inline-flex shrink-0 items-center rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent-text">New to tech?</span>
            <span className="truncate font-medium">Start here: one first course for each direction</span>
            <ArrowRight size={15} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </motion.div>
        <motion.div
          className="relative"
          initial={reduce ? false : { scale: 0.985 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1, ease, delay: 0.1 }}
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl lg:aspect-[5/6]">
            <img src={IMG.hero} alt="An instructor leads a small group through a data pipeline exercise" className="size-full object-cover" fetchPriority="high" />
          </div>
          <div className="soft-shadow absolute -bottom-6 left-4 right-4 grid grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-surface sm:left-auto sm:right-6 sm:w-[26rem]">
            {[
              ['Live', 'or self-paced'],
              ['CAD', 'prices up front'],
              ['Online', 'across Canada'],
            ].map(([n, l]) => (
              <div key={l} className="px-4 py-4">
                <p className="text-2xl font-semibold tabular-nums tracking-tight">{n}</p>
                <p className="text-sm text-muted">{l}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </Container>
    </section>
  )
}

function Clients() {
  const row = [...CLIENT_LOGOS, ...CLIENT_LOGOS]
  return (
    <section className="border-y border-line bg-surface py-12" aria-labelledby="clients-h">
      <Container className="flex flex-col items-center gap-2 text-center">
        <h2 id="clients-h" className="text-xl font-semibold tracking-tight sm:text-2xl">
          Trusted by organizations across Canada
        </h2>
        <p className="text-[15px] text-muted">Government departments, public agencies and employers we have trained since 2015.</p>
      </Container>
      <div className="marquee relative mt-8 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]">
        <ul className="marquee-track flex w-max items-center gap-4 pr-4 [animation-duration:55s]">
          {row.map((c, i) => (
            <li
              key={i}
              aria-hidden={i >= CLIENT_LOGOS.length}
              className="group flex h-24 w-56 shrink-0 items-center justify-center rounded-2xl border border-line bg-white px-6 shadow-[0_1px_2px_rgba(6,18,31,.04)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_-14px_rgba(6,18,31,.25)]"
            >
              <img
                src={c.src}
                alt={i < CLIENT_LOGOS.length ? c.name : ''}
                title={c.name}
                loading="lazy"
                style={{ height: c.h ?? 36 }}
                className={`max-w-full object-contain transition-[filter,opacity] duration-300 ${
                  c.dark ? 'brightness-0 opacity-75 group-hover:opacity-100' : ''
                }`}
              />
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        Also trusted by Correctional Service Canada, GT Hiring Solutions and more.
      </p>
    </section>
  )
}

function Audiences() {
  const cells = [
    {
      title: 'Employers and government',
      body: 'Custom programs for teams of any size, scheduled around operations and reported weekly.',
      to: '/for-corporate',
      img: IMG.team,
      cls: 'lg:col-span-7 lg:row-span-2 min-h-[22rem] lg:min-h-[34rem]',
    },
    {
      title: 'Individuals',
      body: 'Start at beginner level or upgrade what you know. Every course is priced up front.',
      to: '/for-individuals',
      img: IMG.learner,
      cls: 'lg:col-span-5 min-h-[16rem]',
    },
    {
      title: 'Finance professionals',
      body: 'A separate track in retail banking, financial planning and insurance.',
      to: '/ciro',
      img: IMG.finance,
      cls: 'lg:col-span-5 min-h-[16rem]',
    },
  ]
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <Reveal>
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Training built around who is learning.</h2>
        </Reveal>
        <div className="mt-12 grid gap-4 lg:grid-cols-12">
          {cells.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.06} className={c.cls}>
              <Link to={c.to} className="group relative flex size-full min-h-[inherit] flex-col justify-end overflow-hidden rounded-2xl">
                <img src={c.img} alt="" className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06121f]/90 via-[#06121f]/35 to-transparent" />
                <div className="relative flex items-end justify-between gap-6 p-6 sm:p-8">
                  <div>
                    <h3 className="text-2xl font-semibold tracking-tight text-white">{c.title}</h3>
                    <p className="mt-2 max-w-[40ch] leading-relaxed text-white/85">{c.body}</p>
                  </div>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#0d1a29] transition-transform duration-300 group-hover:-rotate-45">
                    <ArrowRight size={18} weight="bold" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

function CareerTracks() {
  return (
    <section className="py-24 sm:py-32" aria-labelledby="tracks-h">
      <Container>
        <Reveal className="max-w-3xl">
          <h2 id="tracks-h" className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Pick a career track.</h2>
          <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-ink-2">Each track is a short list of courses in the order to take them. Take the whole track or just the course you need.</p>
        </Reveal>
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {TRACKS.map((t) => (
            <li key={t.slug}>
              <TrackCard t={t} />
            </li>
          ))}
        </ul>
        <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
          <Link to="/start-here" className="group flex flex-col justify-between gap-6 rounded-2xl bg-accent p-7 text-on-accent sm:flex-row sm:items-center">
            <span>
              <span className="block text-2xl font-semibold tracking-tight">New to tech? Start here</span>
              <span className="mt-1.5 block max-w-[44ch] leading-relaxed opacity-90">Changing careers or just curious? See one beginner course for each direction.</span>
            </span>
            <ArrowRight size={24} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link to="/ciro" className="group flex flex-col justify-between gap-6 rounded-2xl p-7 text-white sm:flex-row sm:items-center" style={{ background: CIRO_NAVY }}>
            <span>
              <span className="block text-xl font-semibold tracking-tight">{CIRO_LABEL}</span>
              <span className="mt-1.5 block max-w-[34ch] leading-relaxed text-white/75">A separate track for financial services professionals.</span>
            </span>
            <ArrowRight size={22} weight="bold" className="shrink-0 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </Container>
    </section>
  )
}

function Trending() {
  const { CATALOG, COURSES } = useCatalog()
  const list = [...TRACK_RANK.keys()].flatMap((s) => COURSES.find((c) => c.slug === s) ?? []).slice(0, 8)
  return (
    <section className="border-t border-line bg-surface py-24 sm:py-32">
      <Container>
        <SectionHeading
          eyebrow="Featured courses"
          title="Start with data, cloud or AI."
          action={
            <LinkButton to="/career-tracks" variant="ghost">
              All career tracks <ArrowRight size={16} weight="bold" />
            </LinkButton>
          }
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((c) => (
            <li key={c.slug}>
              <CourseCard c={c} subjectName={CATALOG.find((s) => s.slug === c.subject)?.category} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

function Subjects() {
  const { CATALOG } = useCatalog()
  return (
    <section className="border-t border-line py-24 sm:py-32">
      <Container>
        <SectionHeading
          title="Browse by subject."
          intro="Every course lists its hours, level and price up front."
          action={
            <LinkButton to="/courses" variant="secondary">
              See the full catalogue
            </LinkButton>
          }
        />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CATALOG.filter((c) => !OFF_HOME.has(c.slug)).map((c) => (
            <SubjectCard key={c.slug} s={c} />
          ))}
        </div>
      </Container>
    </section>
  )
}

// The USPs, as a scroll-driven card stack (21st.dev "Stacking Cards").
function Usps() {
  const cards = [
    {
      icon: SealCheck,
      kicker: 'Career tracks',
      title: 'A clear path, not a pile of courses.',
      body: 'Data Analyst, Data Engineering, Cloud Fundamentals and AI at Work: each track tells you which course to take first and what comes next.',
      stat: ['Step', 'by step, in order'],
      img: IMG.learner,
      to: '/career-tracks',
      cta: 'Compare the tracks',
      tone: 'navy',
    },
    {
      icon: ChalkboardTeacher,
      kicker: 'Live instruction',
      title: 'One-on-one or small groups, with a live instructor.',
      body: 'Learn with an instructor who knows your name and your goals. Ask questions as you go and practise on real work, not just slides.',
      stat: ['1:1', 'or small-group sessions'],
      img: IMG.hero,
      to: '/courses?delivery=Instructor-led',
      cta: 'Instructor-led courses',
      tone: 'blue',
    },
    {
      icon: Buildings,
      kicker: 'Trusted across Canada',
      title: 'Chosen by government teams and employers.',
      body: 'WorkSafeBC, National Defence, Fisheries and Oceans Canada and many more have trained their people with us since 2015.',
      stat: ['2015', 'training Canadians since'],
      img: IMG.team,
      to: '/for-corporate',
      cta: 'Training for organizations',
      tone: 'light',
    },
    {
      icon: ChartLineUp,
      kicker: 'Weekly progress reports',
      title: 'Everyone sees the progress, every week.',
      body: 'Learners and managers get a clear weekly report of what was covered, how it went and what comes next.',
      stat: ['Weekly', 'reports for learners and managers'],
      img: IMG.it,
      to: '/for-corporate',
      cta: 'How team training works',
      tone: 'blue',
    },
    {
      icon: CalendarCheck,
      kicker: 'Learn your way',
      title: 'Live online or self-paced, on your schedule.',
      body: `Choose self-paced or live online courses, from anywhere in Canada. Full days, half days or a custom timetable.`,
      stat: ['CAD', 'prices shown up front'],
      img: IMG.learner,
      to: '/courses',
      cta: 'Browse the catalogue',
      tone: 'light',
    },
    {
      icon: Translate,
      kicker: 'Expert instructors',
      title: 'Practitioners who teach in your language.',
      body: 'Instructors who have run businesses, trained public bodies and shipped software, with multilingual support for learners who need it.',
      stat: ['Live', 'classes with practitioners'],
      img: '/media/site/life-at-qacademy-culture-team.jpg',
      to: '/instructors',
      cta: 'Meet our instructors',
      tone: 'navy',
    },
  ] as const
  const toneCls = {
    navy: 'bg-[#0c2340] text-white',
    blue: 'bg-[#1176BC] text-white',
    light: 'bg-surface text-ink border border-line',
  }
  return (
    <section className="py-24 sm:py-32" aria-labelledby="usp-h">
      <Container>
        <Reveal className="max-w-3xl">
          <p className="text-[15px] font-semibold text-accent-text">Why Q Academy</p>
          <h2 id="usp-h" className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Six reasons learners and employers choose us.</h2>
        </Reveal>
      </Container>
      <StackingCards totalCards={cards.length} scaleMultiplier={0.025} className="mt-10">
        {cards.map((c, i) => {
          const Icon = c.icon
          const dark = c.tone !== 'light'
          return (
            <StackingCardItem key={c.title} index={i} topPosition={`${140 + i * 14}px`} className="h-[78vh] min-h-[560px]">
              <Container className="h-full">
                <article className={`soft-shadow grid h-[min(560px,70vh)] min-h-[500px] overflow-hidden rounded-3xl md:grid-cols-[1.15fr_1fr] ${toneCls[c.tone]}`}>
                  <div className="flex flex-col justify-between gap-6 p-7 sm:p-10 lg:p-12">
                    <div>
                      <p className={`flex items-center gap-2 text-[15px] font-semibold ${c.tone === 'navy' ? 'text-[#c9a45c]' : dark ? 'text-white/85' : 'text-accent-text'}`}>
                        <span className="tabular-nums opacity-60">0{i + 1}</span>
                        <Icon size={18} weight="fill" /> {c.kicker}
                      </p>
                      <h3 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-balance sm:text-4xl">{c.title}</h3>
                      <p className={`mt-4 max-w-[48ch] text-base leading-relaxed sm:text-lg ${dark ? 'text-white/80' : 'text-ink-2'}`}>{c.body}</p>
                    </div>
                    <div className="flex flex-wrap items-end justify-between gap-5">
                      <p>
                        <span className="block text-4xl font-semibold tabular-nums tracking-tight sm:text-5xl">{c.stat[0]}</span>
                        <span className={`text-sm ${dark ? 'text-white/70' : 'text-muted'}`}>{c.stat[1]}</span>
                      </p>
                      <Link
                        to={c.to}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[15px] font-semibold transition-transform active:scale-[0.98] ${
                          c.tone === 'navy' ? 'bg-[#c9a45c] text-[#0c2340]' : dark ? 'bg-white text-[#0c2340]' : 'bg-accent text-on-accent hover:bg-accent-hover'
                        }`}
                      >
                        {c.cta} <ArrowRight size={16} weight="bold" />
                      </Link>
                    </div>
                  </div>
                  <div className="relative hidden md:block">
                    <img src={c.img} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
                  </div>
                </article>
              </Container>
            </StackingCardItem>
          )
        })}
      </StackingCards>
    </section>
  )
}

function Ciro() {
  const { COURSES } = useCatalog()
  const featured = ['canadian-investment-and-securities-essentials', 'personal-financial-services', 'advanced-financial-planning-strategies'].map((slug) => CIRO_COURSES.find((c) => c.slug === slug)!)
  return (
    <section id="ciro" className="relative isolate scroll-mt-36 overflow-hidden py-20 text-white sm:py-28" style={{ background: CIRO_NAVY }}>
      <div className="absolute inset-0 -z-10 opacity-[0.08] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:40px_40px]" />
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-[15px] font-semibold" style={{ color: CIRO_GOLD }}>
              <SealCheck size={18} weight="fill" /> For financial services professionals
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-5xl">{CIRO_LABEL} courses for advisors, planners and branch teams.</h2>
            <p className="mt-4 max-w-[56ch] text-lg leading-relaxed text-white/75">
              Two learning paths, {CIRO_PROGRAMS.map((p) => p.name).join(' and ')}, from your first securities course to advanced planning, tax and estate advice.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/ciro" className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-[15px] font-semibold text-[#0c2340]" style={{ background: CIRO_GOLD }}>
              Explore the finance track <ArrowRight size={16} weight="bold" />
            </Link>
            <Link to="/ciro#firms" className="inline-flex min-h-12 items-center justify-center whitespace-nowrap rounded-full border border-white/30 px-6 text-[15px] font-semibold hover:bg-white/10">
              For firms and branches
            </Link>
          </div>
        </div>
        <ul className="mt-12 grid gap-5 text-ink md:grid-cols-3">
          {featured.map((c) => (
            <li key={c.slug}>
              <CiroCard c={c} course={courseForCiro(c, COURSES)} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

function Instructors() {
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <SectionHeading
          title="Taught by people who have done the job."
          intro={`Instructors and trainers across technology, data, design and business.`}
          action={
            <LinkButton to="/instructors" variant="ghost">
              Meet all instructors <ArrowRight size={16} weight="bold" />
            </LinkButton>
          }
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURED_INSTRUCTORS.map((p, i) => (
            <li key={p.slug}>
              <Reveal delay={i * 0.05} className="h-full">
                <InstructorCard p={p} />
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

function Blog() {
  const POSTS = usePosts()
  return (
    <section className="py-24 sm:py-32">
      <Container>
        <SectionHeading
          title="From the blog."
          action={
            <LinkButton to="/blog" variant="ghost">
              All articles <ArrowRight size={16} weight="bold" />
            </LinkButton>
          }
        />
        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {POSTS.slice(0, 3).map((p) => (
            <li key={p.slug}>
              <PostCard p={p} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section className="border-t border-line bg-surface py-24 sm:py-32">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">Questions, answered.</h2>
          <p className="mt-5 max-w-[40ch] text-lg leading-relaxed text-ink-2">
            <Link to="/faq" className="font-medium text-accent-text underline underline-offset-4">See all questions</Link>, or{' '}
            <Link to="/contact-us" className="font-medium text-accent-text underline underline-offset-4">talk to an advisor</Link>.
          </p>
        </Reveal>
        <div className="divide-y divide-line border-y border-line">
          {FAQ.map((f, i) => {
            const isOpen = open === i
            return (
              <div key={f.q}>
                <h3>
                  <button
                    onClick={() => setOpen(isOpen ? null : i)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${i}`}
                    className="flex min-h-11 w-full items-center justify-between gap-6 py-5 text-left text-lg font-medium"
                  >
                    {f.q}
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-line text-ink-2">
                      {isOpen ? <Minus size={14} weight="bold" /> : <Plus size={14} weight="bold" />}
                    </span>
                  </button>
                </h3>
                {/* Answers stay in the HTML when closed, so crawlers and reviewers always see them. */}
                <div id={`faq-${i}`} hidden={!isOpen}>
                  <p className="max-w-[62ch] pb-6 leading-relaxed text-ink-2">{f.a}</p>
                </div>
              </div>
            )
          })}
        </div>
      </Container>
    </section>
  )
}

function Enquiry() {
  return (
    <section className="py-24 sm:py-32">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-5xl">Tell us what you need to learn.</h2>
          <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-ink-2">
            An advisor will match you to the right course, level and format, and confirm dates and pricing.
          </p>
        </Reveal>
        <Reveal delay={0.06}>
          <EnquiryForm />
        </Reveal>
      </Container>
    </section>
  )
}

export default function Home() {
  useMeta('Q Academy | Online IT, Data and Cloud Courses in Canada')
  return (
    <>
      <Hero />
      <Clients />
      <CareerTracks />
      <Trending />
      <Subjects />
      <Usps />
      <Audiences />
      <Ciro />
      <Reviews />
      <Instructors />
      <Faq />
      <Blog />
      <Enquiry />
    </>
  )
}
