import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

export function Container({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
}

type BtnProps = { to: string; children: ReactNode; variant?: 'primary' | 'secondary' | 'ghost'; className?: string }

const styles = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-line bg-surface text-ink hover:border-ink-2/40',
  ghost: 'text-accent-text hover:bg-accent-soft',
}

export function LinkButton({ to, children, variant = 'primary', className = '', track }: BtnProps & { track?: string }) {
  return (
    <Link
      to={to}
      data-track={track}
      className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[15px] font-semibold transition-[background,border-color,transform] duration-200 active:scale-[0.98] ${styles[variant]} ${className}`}
    >
      {children}
    </Link>
  )
}

// Scroll reveal: a small upward drift only. Content is never hidden (no opacity: 0), so it shows
// even when the animation does not run (crawlers, screen readers, slow phones, deep links).
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { y: 14 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  )
}

export function PageHeader({ eyebrow, title, intro, children }: { eyebrow?: string; title: string; intro: string; children?: ReactNode }) {
  return (
    <section className="border-b border-line bg-surface pb-12 pt-44 sm:pt-48">
      <Container>
        <Reveal>
          {eyebrow && <p className="mb-4 text-sm font-semibold text-accent-text">{eyebrow}</p>}
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-ink-2">{intro}</p>
          {children}
        </Reveal>
      </Container>
    </section>
  )
}

export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {items.map((it, i) => (
          <li key={it.label} className="flex items-center gap-2">
            {i > 0 && <span aria-hidden>/</span>}
            {it.to ? (
              <Link to={it.to} className="inline-flex min-h-8 items-center hover:text-accent-text">
                {it.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-ink-2">{it.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function SectionHeading({ eyebrow, title, intro, action, className = '' }: { eyebrow?: string; title: string; intro?: string; action?: ReactNode; className?: string }) {
  return (
    <Reveal className={`flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between ${className}`}>
      <div className="max-w-2xl">
        {eyebrow && <p className="text-[15px] font-medium text-accent-text">{eyebrow}</p>}
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-[2.6rem] sm:leading-[1.08]">{title}</h2>
        {intro && <p className="mt-4 max-w-[58ch] text-lg leading-relaxed text-ink-2">{intro}</p>}
      </div>
      {action}
    </Reveal>
  )
}
