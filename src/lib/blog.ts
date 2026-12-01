import { useSyncExternalStore } from 'react'
import snapshot from '../data/generated/blog-index.json'

// Blog articles. Starts from the bundled snapshot and switches to live LMS posts from /api/blog.

export type Post = { slug: string; title: string; date: string; excerpt: string; image: string | null; minutes: number }

let posts = snapshot as Post[]
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

let started = false
export function startLiveBlog() {
  if (started || import.meta.env.MODE === 'artifact') return
  started = true
  fetch('/api/blog')
    .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
    .then((live: Post[] | null) => {
      if (!live?.length) return
      const local = new Map(posts.map((p) => [p.slug, p.image]))
      // Prefer images already hosted on this site; new posts use the LMS image.
      posts = live.map((p) => ({ ...p, image: local.get(p.slug) ?? p.image }))
      listeners.forEach((l) => l())
    })
    .catch(() => {})
}

export const usePosts = () => useSyncExternalStore(subscribe, () => posts)

export const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-CA', { month: 'long', day: 'numeric', year: 'numeric' })

const TOPICS: [string, RegExp][] = [
  ['Data and AI', /data|analytic|power bi|intelligence|\bai\b|artificial|excel|python for financial/i],
  ['Cloud', /cloud|aws|azure|linux/i],
  ['Cyber security', /cyber/i],
  ['Software development', /software|coding|python|full stack|developer|bootcamp/i],
  ['Careers', /career|job|employab|diploma|certificate|student|learning|without coding|project management/i],
]
export const topicOf = (p: Pick<Post, 'title'>) => TOPICS.find(([, r]) => r.test(p.title))?.[0] ?? 'Careers'
export const BLOG_TOPICS = TOPICS.map(([t]) => t)

export async function loadPostBody(slug: string): Promise<string | undefined> {
  try {
    const r = await fetch(`/api/blog?slug=${encodeURIComponent(slug)}`)
    if (r.ok && r.headers.get('content-type')?.includes('json')) return (await r.json()).html
  } catch {
    /* fall through to snapshot */
  }
  const m = await import('../data/generated/blog-bodies.json')
  return (m.default as Record<string, string>)[slug]
}
