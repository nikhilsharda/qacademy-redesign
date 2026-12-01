// GET /api/reviews -> { rating, reviews: [{ name, when, text, avatar }], source }
// Live Google reviews from the widget on the Q Academy LMS, cached at the edge.
import { LMS_REVIEWS_URL, parseReviews } from '../shared/reviews.mjs'

export default async function handler(req, res) {
  try {
    const r = await fetch(LMS_REVIEWS_URL, { headers: { 'User-Agent': 'q-academy-site' }, signal: AbortSignal.timeout(15000) })
    if (!r.ok) throw new Error(`LMS responded ${r.status}`)
    const data = parseReviews(await r.text())
    if (!data.reviews.length) throw new Error('No reviews found')
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
    res.status(200).json(data)
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store')
    res.status(502).json({ error: 'Reviews are temporarily unavailable.', detail: String(e.message || e) })
  }
}
