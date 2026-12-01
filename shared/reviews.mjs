// Parses the Google Reviews carousel the LMS renders at /google-review/ (the same widget the
// current qacademy.ca embeds), so the site can show the reviews natively.
import { tidy } from './curate.mjs'

export const LMS_REVIEWS_URL = 'https://learn.qacademy.tech/google-review/'

// Reviews the Canadian site does not show (requested by Q Academy marketing). Matched on the
// reviewer's name, case-insensitive. Add names here to hide more.
export const HIDDEN_REVIEWERS = ['Vaishnavi Dhakad', 'Thakur Surya']
const hidden = new Set(HIDDEN_REVIEWERS.map((n) => n.toLowerCase()))

const pick = (html, cls) => {
  const m = html.match(new RegExp(`class="${cls}[^"]*"[^>]*>([\\s\\S]*?)</`))
  return m ? tidy(m[1].replace(/<[^>]+>/g, ' ')) : ''
}

export function parseReviews(html) {
  const rating = Number(pick(html, 'ue-google-reviews__badge-rating')) || null
  const reviews = html
    .split(/class="ue-google-reviews__item[" ]/)
    .slice(1)
    .map((it) => ({
      name: pick(it, 'ue-google-reviews__item-author-name'),
      when: pick(it, 'ue-google-reviews__item-time-ago'),
      text: pick(it, 'ue-google-reviews__item-text-item'),
      avatar: it.match(/ue-google-reviews__item-img[^>]*src="([^"]+)"/)?.[1] ?? null,
    }))
    .filter((r) => r.name && r.text && !hidden.has(r.name.toLowerCase()))
  return { rating, reviews, source: 'Google' }
}
