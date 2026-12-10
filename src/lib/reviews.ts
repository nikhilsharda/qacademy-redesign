import { useEffect, useState } from 'react'
import snapshot from '../data/generated/reviews.json'

// Google reviews from the LMS widget (/api/reviews), with the bundled snapshot as fallback.
// The star rating shows only when it was read live: a stored rating cannot be shown as current.
export type Review = { name: string; when: string; text: string; avatar: string | null }
export type Reviews = { rating: number | null; reviews: Review[] }

let live: Promise<Reviews | null> | null = null
export function useReviews(): Reviews {
  const [data, setData] = useState<Reviews>({ ...(snapshot as Reviews), rating: null })
  useEffect(() => {
    if (import.meta.env.MODE === 'artifact') return
    let mounted = true
    live ??= fetch('/api/reviews')
      .then((r) => (r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null))
      .catch(() => null)
    live.then((d) => {
      if (!d?.reviews?.length) {
        live = null
        return
      }
      if (mounted) setData(d)
    })
    return () => {
      mounted = false
    }
  }, [])
  return data
}
