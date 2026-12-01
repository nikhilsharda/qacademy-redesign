import { Link } from 'react-router-dom'
import { ArrowRight, SealCheck } from '@phosphor-icons/react'
import { CIRO_COURSES, CIRO_LABEL } from '../data/ciro'
import { ciroPath, useCatalog } from '../lib/catalog'
import { CIRO_GOLD, CIRO_NAVY } from './cards'

/** CIRO ticker pinned under the main navigation on every page, so the accredited courses stay in view. */
export default function CiroTicker() {
  const { COURSES } = useCatalog()
  const row = [...CIRO_COURSES, ...CIRO_COURSES]
  return (
    <section aria-label={`${CIRO_LABEL} courses`} className="soft-shadow relative mt-2 flex items-stretch overflow-hidden rounded-2xl text-white" style={{ background: CIRO_NAVY }}>
      <Link
        to="/ciro"
        className="relative z-10 flex shrink-0 items-center gap-2 px-4 text-[15px] font-semibold sm:px-6 text-[#0c2340] sm:flex"
        style={{ background: CIRO_GOLD }}
      >
        <SealCheck size={20} weight="fill" />
        <span className="sm:hidden">CIRO</span>
        <span className="hidden sm:inline">{CIRO_LABEL} courses</span>
        <ArrowRight size={14} weight="bold" className="hidden sm:block" />
        <span className="absolute -right-3 top-0 h-full w-6 skew-x-[-14deg]" style={{ background: CIRO_GOLD }} aria-hidden />
      </Link>
      <div className="marquee relative min-w-0 flex-1 overflow-hidden py-2.5 [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]">
        <ul className="marquee-track flex w-max items-center [animation-duration:70s]">
          {row.map((c, i) => (
            <li key={i} aria-hidden={i >= CIRO_COURSES.length} className="flex items-center">
              <Link
                to={ciroPath(c, COURSES)}
                tabIndex={i >= CIRO_COURSES.length ? -1 : undefined}
                className="whitespace-nowrap px-5 text-[15px] font-semibold tracking-tight text-white/90 hover:text-white hover:underline hover:underline-offset-4"
              >
                {c.name}
              </Link>
              <SealCheck size={16} weight="fill" style={{ color: CIRO_GOLD }} aria-hidden />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
