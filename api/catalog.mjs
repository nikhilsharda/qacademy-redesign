// GET /api/catalog            -> { subjects, courses, source, builtAt }
// GET /api/catalog?part=details&id=<lmsId> -> { id, price, image, content }
// Live course data from the Q Academy LMS, cleaned by shared/curate.mjs and cached at the edge.
import { curateCatalog } from '../shared/curate.mjs'
import { CONTEXT, LMS_COURSES_URL } from '../shared/context.mjs'

let memo = { at: 0, data: null }
let inflight = null
const TTL = 10 * 60 * 1000

export async function loadCatalog() {
  if (memo.data && Date.now() - memo.at < TTL) return memo.data
  if (inflight) return inflight
  inflight = fetch(LMS_COURSES_URL, { headers: { 'User-Agent': 'q-academy-site' }, signal: AbortSignal.timeout(20000) })
    .then(async (r) => {
      if (!r.ok) throw new Error(`LMS responded ${r.status}`)
      memo = { at: Date.now(), data: curateCatalog(await r.json(), CONTEXT) }
      return memo.data
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

export default async function handler(req, res) {
  try {
    // eslint-disable-next-line no-unused-vars
    const { details, hidden, ...index } = await loadCatalog()
    if (req.query?.part === 'details') {
      const id = req.query?.id
      if (!id || !/^\d+$/.test(id)) {
        res.setHeader('Cache-Control', 'no-store')
        return res.status(400).json({ error: 'A valid course ID is required.' })
      }
      const course = index.courses.find((item) => String(item.lmsId) === id)
      if (!course) {
        res.setHeader('Cache-Control', 'no-store')
        return res.status(404).json({ error: 'Course not found.' })
      }
      res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400')
      return res.status(200).json({ id: course.lmsId, price: course.price, image: course.image, content: details[course.slug] })
    }
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400')
    res.status(200).json(index)
  } catch {
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).json({ error: 'Course data is temporarily unavailable.' })
  }
}
