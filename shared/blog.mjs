// Blog cleanup shared by api/blog.mjs and scripts/snapshot.mjs. Sanitizes WordPress HTML and
// rewrites links to old Q Academy domains to pages on this site.
import sanitizeHtml from 'sanitize-html'
import { courseKey, tidy } from './curate.mjs'

const OLD = /^https?:\/\/(?:[^/]+\.)?(?:qacademy\.tech|wpenginepowered\.com|learn\.qacademy|qrangers\.com)(?=\/|$)/i

export function linkMapper(blogSlugs, courses) {
  const byKey = new Map(courses.map((c) => [courseKey(c.name), c.slug]))
  return (href = '') => {
    if (!href || href.startsWith('#')) return ''
    if (href.startsWith('mailto:')) return href
    if (OLD.test(href) || href.startsWith('/')) {
      const path = href.replace(/^https?:\/\/[^/]+/, '').replace(/\/$/, '')
      const last = path.split('/').pop() || ''
      if (blogSlugs.has(last)) return `/blog/${last}`
      if (path.includes('/course')) return byKey.has(courseKey(last.replace(/-/g, ' '))) ? `/courses/${byKey.get(courseKey(last.replace(/-/g, ' ')))}` : '/courses'
      if (path.includes('contact')) return '/contact-us'
      if (path.includes('about')) return '/about-us'
      if (path.includes('blog')) return '/blog'
      return path ? '/courses' : '/'
    }
    return /^https?:/i.test(href) ? href : ''
  }
}

export function cleanArticle(html, mapLink) {
  return sanitizeHtml(html || '', {
    allowedTags: ['p', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'strong', 'em', 'a', 'blockquote', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br'],
    allowedAttributes: { a: ['href', 'target', 'rel'] },
    transformTags: {
      h1: 'h2',
      b: 'strong',
      i: 'em',
      a: (tag, attribs) => {
        const href = mapLink(attribs.href)
        if (!href) return { tagName: 'span', attribs: {} }
        return { tagName: 'a', attribs: /^https?:/i.test(href) ? { href, target: '_blank', rel: 'noopener' } : { href } }
      },
    },
    exclusiveFilter: (frame) => ['p', 'li', 'h2', 'h3', 'h4', 'strong', 'em', 'span'].includes(frame.tag) && !frame.text.trim(),
  })
    .replace(/\s+/g, ' ')
    .replace(/—/g, ', ')
    .trim()
}

const plain = (s = '') => tidy(sanitizeHtml(String(s), { allowedTags: [], allowedAttributes: {} }))

/** Fetch all published WordPress posts across pages (100 per page). */
export async function fetchAllPosts(host, getJson) {
  const all = []
  for (let page = 1; page <= 20; page++) {
    const batch = await getJson(`${host}/wp-json/wp/v2/posts?per_page=100&page=${page}&_fields=id,slug,date,title,content,excerpt`)
    if (!Array.isArray(batch) || !batch.length) break
    all.push(...batch)
    if (batch.length < 100) break
  }
  return all
}

/** posts: WordPress wp/v2/posts items; index: lmscourses/v2/view-blog items (for cover images). */
export function curateBlog(posts, index, courses) {
  const slugs = new Set(posts.map((p) => p.slug))
  const map = linkMapper(slugs, courses)
  const cover = new Map((index || []).map((b) => [b.post_name, b.image]))
  const list = posts.map((p) => {
    const html = cleanArticle(p.content?.rendered, map)
    return {
      slug: p.slug,
      title: tidy(plain(p.title?.rendered)).replace(/\s+$/, ''),
      date: String(p.date).slice(0, 10),
      excerpt: plain(p.excerpt?.rendered).replace(/\[…\]|\[\.\.\.\]/g, '').trim().slice(0, 220),
      image: cover.get(p.slug) || null,
      minutes: Math.max(2, Math.round(plain(html).split(' ').length / 220)),
      html,
    }
  })
  list.sort((a, b) => b.date.localeCompare(a.date))
  return list
}
