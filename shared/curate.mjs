// Q Academy catalogue cleanup, shared by:
//   - api/catalog.mjs (Vercel function: live LMS data -> cleaned catalogue, cached at the edge)
//   - scripts/snapshot.mjs (writes the bundled fallback used when the API is unreachable)
// Input is the raw LMS course feed (wp-json/lmscourses/v2/courses). Pure functions, no I/O.

const safePoint = (cp) => (cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : '')

const decode = (s = '') =>
  String(s)
    .replace(/&#(\d+);/g, (_, n) => safePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => safePoint(parseInt(n, 16)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&hellip;/g, '...')
    .replace(/&ndash;/g, '-')
    .replace(/&mdash;/g, ', ')

export const slugify = (s) =>
  decode(s).toLowerCase().replace(/&/g, 'and').replace(/\+/g, 'plus').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

/** Comparison key: collapses wording variants of the same course. */
export function courseKey(name) {
  let s = decode(name).toLowerCase()
  s = s
    .replace(/c\+\+/g, 'cplusplus')
    .replace(/\bdp[- ]?203\b/g, ' ')
    // CIRO-approved titles (change list item 4) are the canonical ones.
    .replace(/professional financial planning program/g, 'professional financial planning certification')
    .replace(/strategic financial planning course/g, 'strategic financial planning program')
    .replace(/comptia\s*(security\s*\+|security\s*plus|s\s*\+)/g, 'comptiasec')
    .replace(/certified ethical hacker/g, 'ceh')
    .replace(/\b(free course|free|self paced|self-paced|by q academy|in \d+ hours|\(2 months access\))\b/g, ' ')
    .replace(/\bwith\b|\bthe\b/g, ' ')
    .replace('practioner', 'practitioner')
    .replace('principals', 'principles')
    .replace(/\bintro\b/g, 'introduction')
    .replace('customized', 'custom')
    .replace(/\b2021\b|\b10 days\b/g, ' ')
  for (const [w, d] of [['one', '1'], ['two', '2'], ['three', '3'], ['four', '4'], ['five', '5']]) s = s.replace(new RegExp(`\\blevel ${w}\\b`, 'g'), `level ${d}`)
  return s.replace(/[^a-z0-9]+/g, '')
}

/** Canadian-English copy tidy for titles and text. */
export function tidy(s = '') {
  return decode(s)
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\benroll(ment|ments)?\b/gi, (m, suf) => (m[0] === 'E' ? 'Enrol' : 'enrol') + (suf ? suf : ''))
    .replace(/,? proudly offered by Q Academy!?/gi, '')
    .replace(/\bFundamental of\b/g, 'Fundamentals of')
    .replace(/\bPractioner\b/g, 'Practitioner')
    .replace(/\bPrincipals of\b/g, 'Principles of')
    .trim()
}

export function cleanTitle(raw) {
  let s = tidy(raw)
  s = s.replace(/\s*[-–]\s*Free( Course)?$/i, '')
  s = s.replace(/^Self Paced:\s*/i, '')
  s = s.replace(/\s*[-–]\s*Self Paced.*$/i, '')
  s = s.replace(/\s+By Q Academy$/i, '')
  s = s.replace(/^CS LEVEL (\d)[_ –-]+\s*/i, 'CS Level $1: ')
  s = s.replace(/^QRangers\s*[–-]\s*/, 'QRangers: ')
  s = s.replace(/\s+[–]\s+/g, ': ')
  s = s.replace(/\bPowerBI\b/g, 'Power BI')
  s = s.replace(/[\s:–-]+test$/i, '')
  // Microsoft retired DP-203 on 31 March 2025. Not a credential we award.
  s = s.replace(/\s*[-–:]?\s*\(?DP[- ]?203\)?/gi, '')
  // Use the titles CIRO approved, so advisors and firms find the same name (change list item 4).
  s = s.replace(/^Professional Financial Planning Program$/i, 'Professional Financial Planning Certification')
  s = s.replace(/^Strategic Financial Planning Course$/i, 'Strategic Financial Planning Program')
  // Vendor credentials we prepare for, not ones we award (change list item 13).
  s = s.replace(/^Certified Ethical Hacker$/i, 'CEH Exam Preparation')
  s = s.replace(/^Certified Information Systems Security Professional$/i, 'CISSP Exam Preparation')
  s = s.replace(/^Certified Cloud Security Professional$/i, 'CCSP Exam Preparation')
  return s.replace(/\s+/g, ' ').trim()
}

const text = (html = '') => tidy(String(html).replace(/<[^>]+>/g, ' '))
const items = (html = '', tag) => [...String(html).matchAll(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`, 'gi'))].map((m) => text(m[1])).filter(Boolean)
const bullet = (s) => (s.length < 140 ? s.replace(/\.$/, '') : s)

/** Drops audience text that asks for Indian ID or degrees, or says nothing. */
const cleanAudience = (s) => (/\bpan card|aad?ha+r|any enthusiastic learner|\bBCA\b/i.test(s) ? '' : s)

function summaryOf(src) {
  if (!src) return ''
  const parts = src.split(/(?<=[.!?])\s+/)
  let out = ''
  for (const p of parts) {
    if (out && out.length + p.length > 280) break
    out = `${out} ${p}`.trim()
  }
  if (out.length <= 300) return out
  const cut = out.lastIndexOf(' ', 280)
  return `${out.slice(0, cut > 0 ? cut : 280)}...`
}

const RULES = [
  ['finance', /financ|invest|bank|insurance|mortgage|wealth|portfolio|retirement|lending|mutual fund|securities|aleta|estate/],
  ['accounting', /account|quickbooks|sage|bookkeep|payroll/],
  ['cyber-security', /cyber|security|ethical hack|comptia|cissp/],
  ['cloud', /aws|azure|cloud|devops|kubernetes|linux|server|virtuali|vmware|system installation/],
  ['data-ai', /data|power ?bi|analytics|\bai\b|artificial|machine learning|big data|hadoop|tableau|sql|statistic|intelligence|\br programming/],
  ['blockchain', /blockchain/],
  ['programming', /python|java|ruby|web dev|full ?stack|react|javascript|php|django|coding|programming|\bc\+\+|\bc\b|developer|minecraft|campus training/],
  ['microsoft', /microsoft|excel|word|powerpoint|outlook|onenote|access level|visio|publisher|project level|sharepoint|teams/],
  ['healthcare', /medical|health/],
  ['design-automation', /design|animation|3d|digital marketing|photoshop|branding/],
  ['workplace-skills', /typing/],
  ['computer-basics', /computer basics/],
  ['computer-fundamentals', /computer fundamentals/],
  ['sales-marketing', /sales|marketing|customer relationship/],
  ['professional-skills', /conflict|time management|writing|communication|leadership|organizational|customer service|negotiation/],
  ['business', /business|entrepreneur|law|management|innovation/],
]

// Accreditation or certification body a course is accredited by (CIRO) or prepares for (vendor exams),
// taken from the course title. Shown as "Accredited by" / "Prepares for" on the site.
const BODIES = [
  ['AWS', /\baws\b.*(cloud practi|solutions architect|data engineer)|(cloud practi|solutions architect|data engineer).*\baws\b/i],
  ['Microsoft', /\baz[- ]?\d{3}\b|\bdp[- ]?\d{3}\b|\bpl[- ]?\d{3}\b|azure fundamentals/i],
  ['CompTIA', /comptia/i],
  ['EC-Council', /\bceh\b|certified ethical hacker/i],
  ['(ISC)²', /cissp|ccsp|certified (information systems|cloud) security professional|information systems security/i],
]
export function bodyOf(name) {
  return BODIES.find(([, re]) => re.test(name))?.[0] ?? null
}

const LEVELS = { beginner: 'Beginner', intermediate: 'Intermediate', expert: 'Expert', all_levels: 'All levels' }

function fixLevel(name, level) {
  const n = name.toLowerCase()
  if (/\blevel (1|one)\b/.test(n)) return 'Beginner'
  if (/\blevel (2|two)\b/.test(n) && level === 'Expert') return 'Intermediate'
  if (level === 'Expert' && /\b(intro|introduction|fundamentals?|basics|beginners?|101|foundations?|essentials)\b/.test(n)) return 'Beginner'
  return level || 'All levels'
}

/**
 * @param {any[]} feed            raw LMS courses
 * @param {{ subjects: {slug:string, category:string, description:string, careers:string[], courses:{name:string}[]}[],
 *           ciro: {name:string, level:string}[],
 *           extraSubjects: Record<string, {category:string, description:string, careers:string[]}> }} ctx
 */
export function curateCatalog(feed, ctx) {
  const brochureSubject = new Map()
  for (const s of ctx.subjects) for (const c of s.courses) brochureSubject.set(courseKey(c.name), s.slug)
  const ciroLevel = new Map(ctx.ciro.map((c) => [courseKey(c.name), c.level]))

  const subjectFor = (name) => {
    const hit = brochureSubject.get(courseKey(name))
    if (hit) return hit
    const low = name.toLowerCase()
    return RULES.find(([, re]) => re.test(low))?.[0] ?? 'professional-skills'
  }

  const byKey = new Map()
  for (const c of feed) {
    if (c.post_status && c.post_status !== 'publish') continue
    const name = cleanTitle(c.post_title)
    const key = courseKey(name)
    const paras = items(c.post_content, 'p')
    const highlights = items(c.post_content, 'li').filter((x) => !/CCA ?175/i.test(x)).map(bullet)
    const about = paras.length || highlights.length ? paras : text(c.post_content) ? [text(c.post_content)] : []
    const topics = []
    for (const t of c.topics || []) {
      const title = cleanTitle(String(t.post_title).replace(/^(topic|module)\s*\d+\s*[:\-–.]\s*/i, ''))
      // File names used as topic titles in the LMS are not a curriculum.
      if (/student decks?$|^session (student deck|recording)s?$|^live session recordings?$|^self paced content$|^live sessions?$|^assignments?( \d+)?$|^assessments?$/i.test(title)) continue
      if (title && !topics.some((x) => x.toLowerCase() === title.toLowerCase())) topics.push(title)
    }
    const collections = String(c.category_names || '').split(',').map((x) => x.trim()).filter(Boolean)
    const dur = c.course_duration || {}
    const hours = (Number(dur.hours) || 0) + Math.round(((Number(dur.minutes) || 0) / 60) * 10) / 10
    const rawPrice = [c.sale_price, c.regular_price, c.price].find((v) => v != null && String(v).trim() !== '')
    let price = rawPrice === undefined ? null : Number(rawPrice)
    if (price !== null && !Number.isFinite(price)) price = null
    if (c.course_price_type === 'free' || /\bfree\b/i.test(c.post_title)) price = 0
    const selfPaced = collections.includes('Self Paced') || /self[\s-]?paced/i.test(`${c.post_title} ${text(c.post_content).slice(0, 300)}`)
    const image = Array.isArray(c.images)
      ? c.images.find((item) => typeof item?.guid === 'string' && item.guid.startsWith('https://'))?.guid ?? null
      : null
        const score = String(c.post_content || '').length + 50 * new Set((c.topics || []).map((t) => cleanTitle(String(t.post_title)).toLowerCase())).size
    const rec = {
      lmsId: c.ID,
      lmsSlug: c.post_name,
      productId: c.product_id ? String(c.product_id) : null,
      image,
      slug: '',
      name,
      subject: subjectFor(name),
      level: fixLevel(name, LEVELS[c.course_level] || null),
      hours: hours || null,
      price,
      delivery: selfPaced ? 'Self-paced' : 'Instructor-led',
      collections,
      ciro: ciroLevel.has(key),
      body: ciroLevel.has(key) ? 'CIRO' : bodyOf(name),
      summary: '',
      detail: {
        about,
        highlights,
        benefits: (c.course_benefits || []).map((b) => text(b).replace(/^[•·▪-]\s*/, '')).filter((b) => b && !/CCA ?175|demonstrate readiness|prepare for and demonstrate/i.test(b)).map(bullet),
        requirements: (c.course_requirements || []).map(text).filter(Boolean).map(bullet),
        audience: cleanAudience(text(c.course_target_audience || '')),
        topics,
      },
      _score: score,
    }
    if (rec.ciro) {
      rec.subject = 'finance'
      rec.level = ciroLevel.get(key)
    }
    const prev = byKey.get(key)
    if (prev) {
      const keep = prev._score >= score ? prev : rec
      const drop = keep === prev ? rec : prev
      keep.collections = [...new Set([...keep.collections, ...drop.collections])]
      keep.image ??= drop.image
      byKey.set(key, keep)
    } else byKey.set(key, rec)
  }

  // Courses kept off the site (change list items 11 and 15). Career-related courses of 40+ hours and
  // $4,000+ need PTIB approval in BC, so they stay hidden until Compliance confirms.
  const hidden = []
  for (const [key, c] of byKey) {
    const reason = hideReason(c)
    if (!reason) continue
    hidden.push({ name: c.name, slug: slugify(c.name), subject: c.subject, lmsSlug: c.lmsSlug, hours: c.hours, price: c.price, reason })
    byKey.delete(key)
  }

  const used = new Set()
  const courses = [...byKey.values()].map((c) => {
    let slug = slugify(c.name)
    for (let n = 2; used.has(slug); n++) slug = `${slugify(c.name)}-${n}`
    used.add(slug)
    const d = c.detail
    return { ...c, slug, summary: summaryOf(d.about[0] || d.highlights[0] || '') }
  })

  const order = [...ctx.subjects.map((s) => s.slug), ...Object.keys(ctx.extraSubjects)]
  courses.sort((a, b) => order.indexOf(a.subject) - order.indexOf(b.subject) || a.name.localeCompare(b.name))

  const subjects = order
    .map((slug) => {
      const b = ctx.subjects.find((s) => s.slug === slug) ?? ctx.extraSubjects[slug]
      return { slug, name: b.category, description: b.description, careers: b.careers, count: courses.filter((c) => c.subject === slug).length }
    })
    .filter((s) => s.count)

  const index = courses.map(({ detail: _detail, _score, ...rest }) => rest)
  const details = Object.fromEntries(courses.map((c) => [c.slug, c.detail]))
  return { subjects, courses: index, details, hidden, source: 'lms', builtAt: new Date().toISOString() }
}

/** Why a course is kept off the public site, or null to show it. */
export function hideReason(c) {
  if (/medical terminology/i.test(c.name)) return 'Off-brand for an IT careers site (change list item 15)'
  if (/life insurance licens/i.test(c.name)) return 'Life licensing is regulated by the Insurance Council of BC; no approval on file (compliance review R5, 9 Dec 2026)'
  if (/^(software|web) developer$/i.test(c.name)) return 'Empty page, hidden until reviewed (change list items 11 and 15)'
  if (!c.ciro && (c.hours ?? 0) >= 40 && (c.price ?? 0) >= 4000) return 'BC PTIB threshold: 40+ hours and $4,000+, hidden until Compliance confirms (item 11)'
  return null
}

/** Price and data checks for the business to review (not shown on the site). */
export function priceReview(courses) {
  const rows = []
  const paid = courses.filter((c) => c.price && c.hours)
  for (const c of paid) {
    const perHour = c.price / c.hours
    if (perHour < 10 || perHour > 120) rows.push([c.name, c.hours, c.price, perHour.toFixed(0), 'Unusual price per hour'])
  }
  const byPrice = new Map()
  for (const c of paid) byPrice.set(c.price, [...(byPrice.get(c.price) || []), c])
  for (const [, list] of byPrice) {
    const hrs = list.map((c) => c.hours)
    if (list.length > 1 && Math.max(...hrs) >= 3 * Math.min(...hrs))
      for (const c of list) rows.push([c.name, c.hours, c.price, (c.price / c.hours).toFixed(0), `Same price as courses of very different length (${Math.min(...hrs)} to ${Math.max(...hrs)} h)`])
  }
  return rows
}
