// GET /api/blog              -> [{ slug, title, date, excerpt, image, minutes }]
// GET /api/blog?slug=<slug>  -> { slug, html, ... }
// Live blog from the Q Academy LMS (WordPress), sanitized by shared/blog.mjs and cached at the edge.
import { curateBlog } from '../shared/blog.mjs'
import { LMS_BLOG_HOST } from '../shared/context.mjs'

let memo = { at: 0, data: null }
const TTL = 10 * 60 * 1000
const get = async (url) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'q-academy-site' }, signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`LMS responded ${r.status}`)
  return r.json()
}

async function load() {
  if (memo.data && Date.now() - memo.at < TTL) return memo.data
  const [posts, index] = await Promise.all([
    get(`${LMS_BLOG_HOST}/wp-json/wp/v2/posts?per_page=100&_fields=id,slug,date,title,content,excerpt`),
    get(`${LMS_BLOG_HOST}/wp-json/lmscourses/v2/view-blog`).then((d) => d.blogs || []),
  ])
  memo = { at: Date.now(), data: curateBlog(posts, index, []) }
  return memo.data
}

export default async function handler(req, res) {
  try {
    const list = await load()
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400')
    const slug = req.query?.slug
    if (slug) {
      const post = list.find((p) => p.slug === slug)
      return post ? res.status(200).json(post) : res.status(404).json({ error: 'Not found' })
    }
    res.status(200).json(list.map(({ html, ...p }) => p))
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).json({ error: 'Blog is temporarily unavailable.', detail: String(e.message || e) })
  }
}
