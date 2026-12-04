import { Link } from 'react-router-dom'
import { ArrowRight, ChartBar, Cloud, FlowArrow, Sparkle } from '@phosphor-icons/react'
import type { Track } from '../data/tracks'

export const TRACK_LOOK = {
  chart: { Icon: ChartBar, bg: '#0f5c54' },
  pipeline: { Icon: FlowArrow, bg: '#1f3f8f' },
  cloud: { Icon: Cloud, bg: '#0b6aa8' },
  ai: { Icon: Sparkle, bg: '#54318c' },
}

export function TrackCard({ t }: { t: Track }) {
  const { Icon, bg } = TRACK_LOOK[t.icon]
  return (
    <Link to={`/career-tracks/${t.slug}`} className="group flex h-full flex-col rounded-2xl p-6 text-white transition-transform duration-300 hover:-translate-y-1" style={{ background: bg }}>
      <Icon size={34} weight="duotone" className="text-white/90" />
      <h3 className="mt-6 text-2xl font-semibold tracking-tight">{t.name}</h3>
      <p className="mt-1 text-white/85">{t.tagline}</p>
      <p className="mt-4 text-sm leading-relaxed text-white/80">{t.skills.slice(0, 4).join(', ')}</p>
      <span className="mt-auto inline-flex items-center gap-2 pt-6 text-[15px] font-semibold">
        See the track <ArrowRight size={16} weight="bold" className="transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  )
}
