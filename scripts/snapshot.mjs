// Builds the bundled fallback data from the LMS (or from rip/*.json with --offline), plus
// docs/price-review.csv and public/sitemap.xml. The live site reads /api/catalog and /api/blog;
// this snapshot is only used when those are unreachable (and during local development).
//
//   node scripts/snapshot.mjs            fetch live from the LMS
//   node scripts/snapshot.mjs --offline  use rip/courses.json, rip/posts.json, rip/blog.json
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { cleanTitle, courseKey, curateCatalog, priceReview } from '../shared/curate.mjs'
import { curateBlog, fetchAllPosts } from '../shared/blog.mjs'
import { CONTEXT, LMS_COURSES_URL, LMS_BLOG_HOST } from '../shared/context.mjs'
import { LMS_REVIEWS_URL, parseReviews } from '../shared/reviews.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'src/data/generated')
mkdirSync(OUT, { recursive: true })
mkdirSync(join(ROOT, 'docs'), { recursive: true })
const offline = process.argv.includes('--offline')
const rip = (f) => JSON.parse(readFileSync(join(ROOT, 'rip', f), 'utf8'))
const get = async (url) => {
  const r = await fetch(url, { headers: { 'User-Agent': 'q-academy-site-build' } })
  if (!r.ok) throw new Error(`${r.status} ${url}`)
  return r.json()
}

const feed = offline ? rip('courses.json') : await get(LMS_COURSES_URL)
const catalog = curateCatalog(feed, CONTEXT)
const posts = offline ? rip('posts.json') : await fetchAllPosts(LMS_BLOG_HOST, get)
const blogIndex = offline ? rip('blog.json').blogs : (await get(`${LMS_BLOG_HOST}/wp-json/lmscourses/v2/view-blog`)).blogs
const blog = curateBlog(posts, blogIndex, catalog.courses).map((p) => ({
  ...p,
  image: existsSync(join(ROOT, 'public/media/blog', `${p.slug}.jpg`)) ? `/media/blog/${p.slug}.jpg` : p.image,
}))

let reviews
if (offline) {
  reviews = existsSync(join(OUT, 'reviews.json')) ? JSON.parse(readFileSync(join(OUT, 'reviews.json'), 'utf8')) : { rating: null, reviews: [] }
} else {
  const r = await fetch(LMS_REVIEWS_URL, { headers: { 'User-Agent': 'q-academy-site-build' }, signal: AbortSignal.timeout(15000) })
  if (!r.ok) throw new Error(`${r.status} ${LMS_REVIEWS_URL}`)
  reviews = parseReviews(await r.text())
}
if (reviews.reviews.length) writeFileSync(join(OUT, 'reviews.json'), JSON.stringify(reviews))
else console.warn('reviews: none found on the LMS page, keeping the existing snapshot')

const { details, hidden, ...index } = catalog
writeFileSync(join(OUT, 'catalog.json'), JSON.stringify({ ...index, source: 'snapshot' }))

// Every LMS course record against what the site shows, for the LMS team to check (docs/lms-course-check.csv).
const q = (r) => r.map((x) => `"${String(x ?? '').replace(/"/g, '""')}"`).join(',')
const siteByKey = new Map(catalog.courses.map((c) => [courseKey(c.name), c]))
const hiddenByKey = new Map(hidden.map((c) => [courseKey(c.name), c]))
const firstSeen = new Set()
const check = feed
  .map((r) => {
    const name = cleanTitle(r.post_title)
    const key = courseKey(name)
    const site = siteByKey.get(key)
    const hide = hiddenByKey.get(key)
    const status = r.post_status || 'publish'
    let shown = 'No'
    let note = ''
    if (status !== 'publish') note = `Not published in the LMS (${status})`
    else if (hide) note = hide.reason
    else if (site) {
      shown = firstSeen.has(key) ? 'Merged' : 'Yes'
      note = firstSeen.has(key) ? `Same course as another LMS record, shown once at /courses/${site.slug}` : `/courses/${site.slug}`
      firstSeen.add(key)
    } else note = 'Not matched (check the title)'
    return [r.ID, r.post_title, status, shown, site?.name ?? hide?.name ?? name, note]
  })
  .sort((a, b) => String(a[1]).localeCompare(String(b[1])))
writeFileSync(join(ROOT, 'docs/lms-course-check.csv'), [q(['LMS ID', 'LMS title', 'LMS status', 'On the site', 'Site title', 'Page or reason']), ...check.map(q)].join('\n') + '\n')
console.log(`LMS records ${feed.length}: shown ${check.filter((r) => r[3] === 'Yes').length}, merged ${check.filter((r) => r[3] === 'Merged').length}, hidden or unpublished ${check.filter((r) => r[3] === 'No').length}`)
writeFileSync(join(OUT, 'course-details.json'), JSON.stringify(details))
writeFileSync(join(OUT, 'blog-index.json'), JSON.stringify(blog.map(({ html: _html, ...p }) => p)))
writeFileSync(join(OUT, 'blog-bodies.json'), JSON.stringify(Object.fromEntries(blog.map((p) => [p.slug, p.html]))))

const csv = [['Course', 'Hours', 'Price (CAD)', 'Price per hour', 'Check'], ...priceReview(catalog.courses)]
  .map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(','))
  .join('\n')
writeFileSync(join(ROOT, 'docs/price-review.csv'), csv + '\n')

const SITE = 'https://qacademy.ca'
const today = new Date().toISOString().slice(0, 10)
const statics = ['', 'courses', 'ciro', 'for-corporate', 'for-individuals', 'for-universities-colleges', 'about-us', 'instructors', 'life-at-qacademy', 'careers', 'start-here', 'career-tracks', 'blog', 'contact-us', 'how-to-enrol', 'faq', 'become-an-instructor', 'become-a-partner', 'become-an-affiliate', 'terms-and-conditions', 'privacy-policy', 'cancellations-refund']
const TRACKS = [...readFileSync(join(ROOT, 'src/data/tracks.ts'), 'utf8').matchAll(/^    slug: '([a-z0-9-]+)'/gm)].map((m) => m[1])
const urls = [
  ...statics.map((p) => `${SITE}/${p}`),
  ...TRACKS.map((t) => `${SITE}/career-tracks/${t}`),
  ...catalog.subjects.map((s) => `${SITE}/courses/subject/${s.slug}`),
  // Courses without a description are noindexed on the page, so they stay out of the sitemap too.
  ...catalog.courses.filter((c) => c.ciro || c.summary?.trim()).map((c) => `${SITE}/courses/${c.slug}`),
  ...blog.map((p) => `${SITE}/blog/${p.slug}`),
]
const escXml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
writeFileSync(join(ROOT, 'public/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${escXml(u)}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`)
writeFileSync(join(ROOT, 'public/sitemap_index.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap><loc>${SITE}/sitemap.xml</loc><lastmod>${today}</lastmod></sitemap>\n</sitemapindex>\n`)

// 301 map from qacademy.ca URL patterns to the new pages (vercel.json "redirects").
const vercelPath = join(ROOT, 'vercel.json')
const vercel = JSON.parse(readFileSync(vercelPath, 'utf8'))
const courseRedirects = catalog.courses
  .filter((c) => c.lmsSlug)
  .map((c) => ({ source: `/course/${c.lmsSlug}/:id*`, destination: `/courses/${c.slug}`, permanent: true }))
vercel.redirects = [
  // Renamed courses keep their old page addresses.
  { source: '/courses/data-engineering-on-microsoft-azure-dp-203', destination: '/courses/data-engineering-on-microsoft-azure', permanent: true },
  { source: '/courses/professional-financial-planning-program', destination: '/courses/professional-financial-planning-certification', permanent: true },
  { source: '/finance/professional-financial-planning-certification', destination: '/courses/professional-financial-planning-certification', permanent: true },
  { source: '/courses/strategic-financial-planning-course', destination: '/courses/strategic-financial-planning-program', permanent: true },
  { source: '/courses/certified-ethical-hacker', destination: '/courses/ceh-exam-preparation', permanent: true },
  { source: '/courses/certified-information-systems-security-professional', destination: '/courses/cissp-exam-preparation', permanent: true },
  { source: '/courses/certified-cloud-security-professional', destination: '/courses/ccsp-exam-preparation', permanent: true },
  // Hidden courses (see docs/lms-course-check.csv) send visitors to their subject page.
  ...hidden.flatMap((c) => [
    { source: `/courses/${c.slug}`, destination: `/courses/subject/${c.subject}`, permanent: false },
    ...(c.lmsSlug ? [{ source: `/course/${c.lmsSlug}/:id*`, destination: `/courses/subject/${c.subject}`, permanent: false }] : []),
  ]),
  ...courseRedirects,
  { source: '/course/:slug/:id*', destination: '/courses', permanent: true },
  { source: '/courses/:id(\\d+)/c/:rest*', destination: '/courses', permanent: true },
  { source: '/courses/:id(\\d+)/t/:rest*', destination: '/courses', permanent: true },
  { source: '/courses-cat', destination: '/courses', permanent: true },
  { source: '/courses-main', destination: '/courses', permanent: true },
  { source: '/we-offer', destination: '/for-corporate', permanent: true },
  { source: '/industry-partners', destination: '/become-a-partner', permanent: true },
  { source: '/university-partners', destination: '/for-universities-colleges', permanent: true },
  { source: '/data-and-analytics', destination: '/courses/subject/data-ai', permanent: true },
  { source: '/cloud-computing', destination: '/courses/subject/cloud', permanent: true },
  { source: '/data-science-course', destination: '/courses/subject/data-ai', permanent: true },
  { source: '/labs', destination: '/courses', permanent: true },
  { source: '/site-map', destination: '/sitemap.xml', permanent: true },
  { source: '/finance', destination: '/ciro', permanent: true },
  { source: '/courses/view/all', destination: '/courses', permanent: true },
]
writeFileSync(vercelPath, JSON.stringify(vercel, null, 2) + '\n')

console.log(`courses ${catalog.courses.length} (from ${feed.length} LMS records), subjects ${catalog.subjects.length}, CIRO ${catalog.courses.filter((c) => c.ciro).length}`)
console.log(`blog ${blog.length}, price checks ${csv.split('\n').length - 1}, sitemap ${urls.length}`)
