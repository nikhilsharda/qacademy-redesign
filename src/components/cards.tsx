import { Link } from 'react-router-dom'
import {
  ArrowRight, ArrowUpRight, Clock, SealCheck, Desktop, Cpu, MicrosoftExcelLogo, Calculator, Megaphone, Buildings, ChatsCircle, Database, Code, Cloud,
  ShieldCheck, LinkSimple, Bank, PenNib, FirstAidKit, Keyboard,
} from '@phosphor-icons/react'
import { cad, coursePath, hoursLabel, type Category, type Course } from '../lib/catalog'
import { CIRO_SHORT, type CiroCourse } from '../data/ciro'
import { topicOf, type Post } from '../lib/blog'
import type { Instructor } from '../data/people'

export const SUBJECT_ICONS: Record<string, typeof Desktop> = {
  'computer-basics': Desktop, 'computer-fundamentals': Cpu, microsoft: MicrosoftExcelLogo, accounting: Calculator,
  'sales-marketing': Megaphone, business: Buildings, 'professional-skills': ChatsCircle, 'data-ai': Database,
  programming: Code, cloud: Cloud, 'cyber-security': ShieldCheck, blockchain: LinkSimple, finance: Bank,
  'design-automation': PenNib, healthcare: FirstAidKit, 'workplace-skills': Keyboard,
}

// One cover system for every course (replaces the AI-generated artwork): category colour, a quiet
// grid pattern and the subject icon. CIRO courses use navy with a gold seal. Colours are fixed hues
// with white text, so covers read the same in light and dark themes.
export const SUBJECT_TONES: Record<string, string> = {
  'computer-basics': '#2f4a6d', 'computer-fundamentals': '#2c4f78', microsoft: '#1d5a4b', accounting: '#4b3f6e',
  'sales-marketing': '#7a3a3a', business: '#5b4a2d', 'professional-skills': '#365a60', 'data-ai': '#21476d',
  programming: '#2a3858', cloud: '#1c5876', 'cyber-security': '#3b2f52', blockchain: '#4c3a28', finance: '#173a5e',
  'design-automation': '#6a3451', healthcare: '#1e5853', 'workplace-skills': '#474b52',
}
export const CIRO_NAVY = '#0c2340'
export const CIRO_GOLD = '#c9a45c'

export function Cover({
  subject,
  title,
  subjectName,
  ciro = false,
  meta,
  className = '',
}: {
  subject: string
  title?: string
  subjectName?: string
  ciro?: boolean
  meta?: string
  className?: string
}) {
  const Icon = SUBJECT_ICONS[subject] ?? Desktop
  const bg = ciro ? CIRO_NAVY : SUBJECT_TONES[subject] ?? '#2a3858'
  return (
    <div className={`relative isolate flex size-full flex-col justify-between overflow-hidden p-5 text-white sm:p-6 ${className}`} style={{ background: bg }} aria-hidden>
      <div className="absolute inset-0 -z-10 opacity-[0.14] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="absolute -bottom-10 -right-10 -z-10 size-48 rounded-full bg-white/[0.06]" />
      <Icon weight="duotone" className="absolute bottom-4 right-4 -z-10 size-24 text-white/20 sm:size-28" />
      <div className="flex items-center justify-between gap-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-white/80">
        <span className="truncate">{subjectName}</span>
        {ciro && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] text-[#0c2340]" style={{ background: CIRO_GOLD }}>
            <SealCheck size={13} weight="fill" /> {CIRO_SHORT}
          </span>
        )}
      </div>
      {title && <p className="max-w-[18ch] text-2xl font-semibold leading-tight tracking-tight text-balance sm:text-[1.9rem]">{title}</p>}
      {meta && <p className="text-sm text-white/75">{meta}</p>}
    </div>
  )
}

export function CourseCard({ c, subjectName }: { c: Course; subjectName?: string }) {
  return (
    <Link
      to={coursePath(c)}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_18px_40px_-24px_hsl(var(--shadow)/0.45)]"
    >
      <div className="aspect-[16/9] overflow-hidden">
        <Cover subject={c.subject} subjectName={subjectName} ciro={c.ciroCE} className="transition-transform duration-500 ease-out group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-muted">
          {c.level && <span>{c.level}</span>}
          {c.delivery && <span>{c.delivery}</span>}
          {c.body && c.body !== 'CIRO' && <span className="font-medium text-accent-text">{c.body} cert prep</span>}
        </div>
        <h3 className="mt-2 text-[17px] font-semibold leading-snug text-balance">{c.name}</h3>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
          <span className="inline-flex items-center gap-1.5 tabular-nums text-muted">
            <Clock size={15} /> {hoursLabel(c.hours)}
          </span>
          <span className="font-semibold tabular-nums">{cad(c.price)}</span>
        </div>
      </div>
    </Link>
  )
}

export function SubjectCard({ s }: { s: Category }) {
  const Icon = SUBJECT_ICONS[s.slug] ?? Desktop
  return (
    <Link
      to={`/courses/subject/${s.slug}`}
      className="group relative isolate flex min-h-[11.5rem] flex-col justify-between overflow-hidden rounded-2xl p-5 text-white transition-transform duration-300 hover:-translate-y-1"
      style={{ background: SUBJECT_TONES[s.slug] ?? '#2a3858' }}
    >
      <div className="absolute inset-0 -z-10 opacity-[0.12] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:24px_24px]" />
      <Icon size={30} weight="duotone" className="text-white/85" />
      <div>
        <h3 className="text-lg font-semibold leading-snug">{s.category}</h3>
        <p className="mt-1 flex items-center justify-between text-sm text-white/75">
          View courses
          <ArrowRight size={16} weight="bold" className="transition-transform group-hover:translate-x-1" />
        </p>
      </div>
    </Link>
  )
}

export function PostCard({ p, large = false }: { p: Post; large?: boolean }) {
  return (
    <Link to={`/blog/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-colors hover:border-accent/60">
      <div className={`${large ? 'aspect-[16/9]' : 'aspect-[16/10]'} overflow-hidden bg-surface-2`}>
        {p.image ? (
          <img src={p.image} alt="" loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
        ) : (
          <Cover subject="data-ai" subjectName={topicOf(p)} />
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="flex flex-wrap gap-x-3 text-[13px] text-muted">
          <span className="font-medium text-accent-text">{topicOf(p)}</span>
          <span>{p.minutes} min read</span>
        </p>
        <h3 className={`mt-3 font-semibold leading-snug text-balance ${large ? 'text-2xl' : 'text-lg'}`}>{p.title}</h3>
        {large && <p className="mt-3 leading-relaxed text-ink-2">{p.excerpt}</p>}
        <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-[15px] font-semibold text-accent-text">
          Read article <ArrowUpRight size={15} weight="bold" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  )
}

const initials = (n: string) => n.replace(/^(Dr|Mr|Ms)\.\s*/, '').split(/\s+/).map((w) => w[0]).slice(0, 2).join('')

export function Avatar({ p, className = '' }: { p: Instructor; className?: string }) {
  return p.photo ? (
    <img src={p.photo} alt={p.name} loading="lazy" decoding="async" width={600} height={450} className={`bg-surface-2 object-cover ${className}`} />
  ) : (
    <div className={`flex items-center justify-center bg-accent-soft text-xl font-semibold text-accent-text ${className}`} aria-hidden>
      {initials(p.name)}
    </div>
  )
}

export function InstructorCard({ p, detailed = false }: { p: Instructor; detailed?: boolean }) {
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <Avatar p={p} className="aspect-[4/3] w-full object-[50%_25%]" />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-semibold leading-snug">{p.name}</h3>
        <p className="mt-0.5 text-sm text-muted">{p.credential}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-2">{detailed && p.bio ? p.bio : p.focus}</p>
        <p className="mt-auto pt-4 text-sm font-medium text-accent-text">{p.years} years of experience</p>
      </div>
    </article>
  )
}

/** Premium card for CIRO-accredited courses: navy and gold, CE details, individual and branch CTAs. */
export function CiroCard({ c, course }: { c: CiroCourse; course?: Course }) {
  const enrol = course ? coursePath(course) : '/ciro'
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#0c2340]/15 bg-surface shadow-[0_24px_50px_-40px_rgba(12,35,64,0.7)]">
      <div className="relative isolate p-5 text-white" style={{ background: CIRO_NAVY }}>
        <div className="absolute inset-0 -z-10 opacity-[0.12] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="flex items-center justify-between gap-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-white/75">
          <span>{c.program}</span>
          <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] text-[#0c2340]" style={{ background: CIRO_GOLD }}>
            <SealCheck size={13} weight="fill" /> {CIRO_SHORT}
          </span>
        </div>
        <h3 className="mt-6 text-xl font-semibold leading-snug text-balance">{c.name}</h3>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[15px] leading-relaxed text-ink-2">{c.summary}</p>
        <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4 text-sm">
          <div>
            <dt className="text-muted">Length</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{c.hours} h</dd>
          </div>
          <div>
            <dt className="text-muted">Level</dt>
            <dd className="mt-0.5 font-semibold">{course?.level ?? 'All levels'}</dd>
          </div>
          <div>
            <dt className="text-muted">{c.ceCredits != null ? 'CE credits' : 'Price'}</dt>
            <dd className="mt-0.5 font-semibold tabular-nums">{c.ceCredits != null ? c.ceCredits : cad(course?.price ?? null)}</dd>
          </div>
        </dl>
        <div className="mt-auto flex flex-col gap-2 pt-5 sm:flex-row">
          <Link to={enrol} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0c2340] px-4 text-[15px] font-semibold text-white hover:bg-[#123059] dark:bg-[#c9a45c] dark:text-[#0c2340]">
            Enrol individually
          </Link>
          <Link to={`/contact-us?program=${encodeURIComponent('CIRO training for a firm or branch')}&course=${encodeURIComponent(c.name)}`} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-line px-4 text-[15px] font-semibold hover:border-ink-2/40">
            Train your branch
          </Link>
        </div>
      </div>
    </article>
  )
}
