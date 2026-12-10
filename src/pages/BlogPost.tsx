import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { ArrowRight } from '@phosphor-icons/react'
import { Breadcrumbs, Container, LinkButton } from '../components/ui'
import { PostCard } from '../components/cards'
import { loadPostBody, topicOf, usePosts } from '../lib/blog'
import { useMeta } from '../lib/meta'

export default function BlogPost() {
  const { slug = '' } = useParams()
  const POSTS = usePosts()
  const p = POSTS.find((x) => x.slug === slug)
  const [loaded, setLoaded] = useState<{ slug: string; html: string } | null>(null)
  const body = p && loaded?.slug === p.slug ? loaded.html : null
  useMeta(p ? p.title : 'Blog', p?.excerpt)

  useEffect(() => {
    if (!p) return
    let live = true
    loadPostBody(p.slug)
      .then((b) => live && setLoaded({ slug: p.slug, html: b ?? '' }))
      .catch(() => live && setLoaded({ slug: p.slug, html: '' }))
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p?.slug])

  if (!p) return <Navigate to="/blog" replace />
  const topic = topicOf(p)
  const related = POSTS.filter((x) => x.slug !== p.slug && topicOf(x) === topic).slice(0, 3)

  return (
    <>
      <article>
        <header className="border-b border-line bg-surface pb-12 pt-44 sm:pt-48">
          <Container className="max-w-4xl">
            <Breadcrumbs items={[{ label: 'Blog', to: '/blog' }, { label: topic }]} />
            <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-5xl">{p.title}</h1>
            <p className="mt-5 flex flex-wrap gap-x-4 text-[15px] text-muted">
              <span>{p.minutes} min read</span>
              <span>Q Academy</span>
            </p>
          </Container>
          {p.image && (
            <Container className="mt-10 max-w-5xl">
              <div className="overflow-hidden rounded-2xl border border-line bg-surface-2">
                <img src={p.image} alt="" className="aspect-[16/8] w-full object-cover" />
              </div>
            </Container>
          )}
        </header>
        <Container className="max-w-3xl py-14 sm:py-16">
          {body === null ? (
            <div className="space-y-4" aria-label="Loading article">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-4 animate-pulse rounded bg-surface-2" style={{ width: `${90 - i * 7}%` }} />
              ))}
            </div>
          ) : (
            // Article HTML is sanitized at build time (scripts/build-data.py).
            <div className="prose-article" dangerouslySetInnerHTML={{ __html: body }} />
          )}
          <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl bg-accent-soft p-7 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-tight">Ready to build these skills?</h2>
              <p className="mt-1 text-ink-2">Browse the catalogue or ask an advisor where to start.</p>
            </div>
            <LinkButton to="/courses">
              Browse courses <ArrowRight size={16} weight="bold" />
            </LinkButton>
          </div>
        </Container>
      </article>
      {related.length > 0 && (
        <section className="border-t border-line bg-surface py-16">
          <Container>
            <h2 className="text-2xl font-semibold tracking-tight">More on {topic.toLowerCase()}</h2>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <li key={r.slug}>
                  <PostCard p={r} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  )
}
