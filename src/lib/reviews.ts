import { useEffect, useState } from 'react'
import snapshot from '../data/generated/reviews.json'

// Google reviews from the LMS widget (/api/reviews), with the bundled snapshot as fallback.
export type Review = { name: string; when: string; text: string; avatar: string | null }
export type Reviews = { rating: number | null; reviews: Review[] }

let live: Promise<Reviews | null> | null = null
export function useReviews(): Reviews {
  const [data, setData] = useState<Reviews>(snapshot as Reviews)
  useEffect(() => {
    if (import.meta.env.MODE === 'artifact') return
    live ??= fetch('/api/reviews')
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
      .catch(() => null)
    live.then((d) => d?.reviews?.length && setData(d))
  }, [])
  return data
}
