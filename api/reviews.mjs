// GET /api/reviews -> { rating, reviews: [{ name, when, text, avatar }], source }
// Live Google reviews from the widget on the Q Academy LMS, cached at the edge.
import { LMS_REVIEWS_URL, parseReviews } from '../shared/reviews.mjs'

let memo = { at: 0, data: null }
let inflight = null
const TTL = 60 * 60 * 1000

async function load() {
  if (memo.data && Date.now() - memo.at < TTL) return memo.data
  if (inflight) return inflight
  inflight = fetch(LMS_REVIEWS_URL, { headers: { 'User-Agent': 'q-academy-site' }, signal: AbortSignal.timeout(15000) })
    .then(async (r) => {
      if (!r.ok) throw new Error(`LMS responded ${r.status}`)
      const data = parseReviews(await r.text())
      if (!data.reviews.length) throw new Error('No reviews found')
      memo = { at: Date.now(), data }
      return data
    })
    .finally(() => {
      inflight = null
    })
  return inflight
}

export default async function handler(req, res) {
  try {
    const data = await load()
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
    res.status(200).json(data)
  } catch {
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).json({ error: 'Reviews are temporarily unavailable.' })
  }
}
