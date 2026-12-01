// GET /api/catalog            -> { subjects, courses, source, builtAt }
// GET /api/catalog?part=details -> { [courseSlug]: { about, highlights, benefits, requirements, audience, topics } }
// Live course data from the Q Academy LMS, cleaned by shared/curate.mjs and cached at the edge.
import { curateCatalog } from '../shared/curate.mjs'
import { CONTEXT, LMS_COURSES_URL } from '../shared/context.mjs'

let memo = { at: 0, data: null }
const TTL = 10 * 60 * 1000

async function load() {
  if (memo.data && Date.now() - memo.at < TTL) return memo.data
  const r = await fetch(LMS_COURSES_URL, { headers: { 'User-Agent': 'q-academy-site' }, signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`LMS responded ${r.status}`)
  memo = { at: Date.now(), data: curateCatalog(await r.json(), CONTEXT) }
  return memo.data
}

export default async function handler(req, res) {
  try {
    const { details, ...index } = await load()
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400')
    res.status(200).json(req.query?.part === 'details' ? details : index)
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).json({ error: 'Course data is temporarily unavailable.', detail: String(e.message || e) })
  }
}
