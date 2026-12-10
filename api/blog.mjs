// GET /api/blog              -> [{ slug, title, date, excerpt, image, minutes }]
// GET /api/blog?slug=<slug>  -> { slug, html, ... }
// Live blog from the Q Academy LMS (WordPress), sanitized by shared/blog.mjs and cached at the edge.
import { curateBlog, fetchAllPosts } from '../shared/blog.mjs'
import { LMS_BLOG_HOST } from '../shared/context.mjs'
import { loadCatalog } from './catalog.mjs'
import fallbackCatalog from '../src/data/generated/catalog.json' with { type: 'json' }

let memo = { at: 0, data: null }
let inflight = null
const TTL = 10 * 60 * 1000
const get = async (url) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'q-academy-site' }, signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`LMS responded ${r.status}`)
  return r.json()
}

async function load() {
  if (memo.data && Date.now() - memo.at < TTL) return memo.data
  if (inflight) return inflight
  inflight = Promise.all([
    fetchAllPosts(LMS_BLOG_HOST, get),
    get(`${LMS_BLOG_HOST}/wp-json/lmscourses/v2/view-blog`).then((d) => d.blogs || []),
    loadCatalog().then((c) => c.courses).catch(() => fallbackCatalog.courses),
  ])
    .then(([posts, index, courses]) => {
      memo = { at: Date.now(), data: curateBlog(posts, index, courses) }
      return memo.data
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

export default async function handler(req, res) {
  try {
    const list = await load()
    const slug = req.query?.slug
    if (slug) {
      const post = typeof slug === 'string' ? list.find((p) => p.slug === slug) : null
      if (!post) {
        res.setHeader('Cache-Control', 'no-store')
        return res.status(404).json({ error: 'Not found' })
      }
      res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400')
      return res.status(200).json(post)
    }
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400')
    res.status(200).json(list.map(({ html: _html, ...p }) => p))
  } catch {
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).json({ error: 'Blog is temporarily unavailable.' })
  }
}
