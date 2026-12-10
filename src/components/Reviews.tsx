import { Star, Quotes } from '@phosphor-icons/react'
import { Container, SectionHeading } from './ui'
import { useReviews } from '../lib/reviews'
import { GOOGLE_RATING } from '../data/site'

/** Learner reviews from Q Academy's Google Business Profile (read through the LMS widget). */
export default function Reviews() {
  const { reviews } = useReviews()
  const { rating, count, asOf } = GOOGLE_RATING
  if (!reviews.length) return null
  return (
    <section className="border-t border-line bg-surface py-24 sm:py-28" aria-labelledby="reviews-h">
      <Container>
        <SectionHeading
          eyebrow="Learner reviews"
          title="What learners say about us."
          action={
            <p className="flex items-center gap-3 rounded-2xl border border-line bg-bg px-5 py-3">
              <span className="text-3xl font-semibold tabular-nums">{rating.toFixed(1)}</span>
              <span>
                <span className="flex text-[#f5a623]" aria-label={`${rating} out of 5 stars`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <Star key={i} size={16} weight={i <= Math.round(rating) ? 'fill' : 'regular'} />
                  ))}
                </span>
                <span className="text-sm text-muted">on Google ({count} reviews, as of {asOf})</span>
              </span>
            </p>
          }
        />
        <h2 id="reviews-h" className="sr-only">Learner reviews</h2>
        <ul className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {reviews.slice(0, 6).map((r) => (
            <li key={r.name + r.when} className="flex flex-col rounded-2xl border border-line bg-bg p-6">
              <Quotes size={26} weight="fill" className="text-accent/40" />
              <p className="mt-3 flex-1 leading-relaxed text-ink-2">{r.text}</p>
              <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                {/* Initials, not Google profile photos: those load from Google's servers and can time out. */}
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft font-semibold text-accent-text" aria-hidden>
                  {r.name.split(' ').map((w) => w[0]).slice(0, 2).join('')}
                </span>
                <div>
                  <p className="font-semibold leading-tight">{r.name}</p>
                  <p className="text-sm text-muted">Google review · {r.when}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}
