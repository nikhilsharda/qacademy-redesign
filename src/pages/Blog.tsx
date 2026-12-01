import { useState } from 'react'
import { Container, PageHeader } from '../components/ui'
import { PostCard } from '../components/cards'
import { BLOG_TOPICS, topicOf, usePosts } from '../lib/blog'
import { useMeta } from '../lib/meta'

export default function Blog() {
  const POSTS = usePosts()
  useMeta('Blog', 'Career guides and industry insight on IT, data, cloud, cyber security and software development in Canada.')
  const [topic, setTopic] = useState('')
  const list = topic ? POSTS.filter((p) => topicOf(p) === topic) : POSTS
  const [lead, ...rest] = list

  return (
    <>
      <PageHeader eyebrow="Blog" title="Insight for your next career move" intro={`Articles on in-demand skills, Canadian tech careers and choosing the right training.`}>
        <div className="mt-8 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]" role="group" aria-label="Filter by topic">
          {['', ...BLOG_TOPICS].map((t) => (
            <button
              key={t || 'all'}
              onClick={() => setTopic(t)}
              aria-pressed={topic === t}
              className={`inline-flex min-h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium transition-colors ${
                topic === t ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface text-ink-2 hover:text-ink'
              }`}
            >
              {t || 'All articles'}
            </button>
          ))}
        </div>
      </PageHeader>
      <Container className="py-14 sm:py-20">
        {lead && (
          <div className="mb-10">
            <PostCard p={lead} large />
          </div>
        )}
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {rest.map((p) => (
            <li key={p.slug}>
              <PostCard p={p} />
            </li>
          ))}
        </ul>
      </Container>
    </>
  )
}
