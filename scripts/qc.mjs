// Browser QC: header widths, hover menus, form validation, cart, every sitemap page, FAQ, mobile.
// Form and checkout requests are intercepted, so nothing is sent to the LMS.
//   node scripts/qc.mjs <folder for screenshots> [base URL]
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const OUT = process.argv[2]
const BASE = process.argv[3] ?? 'http://localhost:5178'
const browser = await chromium.launch()
const errors = new Set()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const watch = (p) => p.on('pageerror', (e) => errors.add(`${p.url()} ${e.message}`))
const p = await ctx.newPage()
watch(p)
const ok = (name, pass, note = '') => console.log(pass ? 'PASS' : 'FAIL', name, note)
const go = async (u, sel = '#main h1') => {
  await p.goto(BASE + u)
  await p.waitForSelector(sel)
  await p.waitForTimeout(400)
}

// Header at common widths, empty and with a course in the cart (the cart icon only shows then)
const CART = JSON.stringify({ items: [{ productId: '1', key: 'k', name: 'Power BI', slug: 'power-bi', lineTotal: 960 }], coupons: [], subtotal: 960, discount: 0, total: 960, cookies: [] })
for (const [w, cart] of [320, 375, 414, 768, 1024, 1180, 1280, 1366, 1440, 1536, 1920].flatMap((w) => [[w, ''], [w, CART]])) {
  await p.setViewportSize({ width: w, height: 900 })
  await p.goto(BASE + '/')
  await p.evaluate((c) => localStorage.setItem('qa-cart', c), cart)
  await go('/')
  const r = await p.evaluate(() => {
    // Add a 44px button, as the team's staging build has an extra account button in the header.
    const right = [...document.querySelectorAll('header .h-16 > div')].find((d) => d.offsetParent)
    const extra = document.createElement('button')
    extra.style.cssText = 'width:44px;height:44px;flex-shrink:0'
    right?.prepend(extra)
    const box = document.querySelector('header .backdrop-blur-md').getBoundingClientRect()
    const vis = [...document.querySelectorAll('header .h-16 a, header .h-16 button')].filter((e) => e.offsetParent && e.getBoundingClientRect().width > 1)
    const rects = vis.map((e) => e.getBoundingClientRect())
    const cut = vis.filter((e, i) => rects[i].right > box.right - 4 || rects[i].left < box.left).map((e) => e.textContent)
    let overlaps = 0
    rects.forEach((a, i) => rects.slice(i + 1).forEach((c) => { if (a.left < c.right - 1 && c.left < a.right - 1) overlaps++ }))
    return { cut, overlaps, cta: vis.some((e) => /Browse courses/.test(e.textContent)), scroll: document.documentElement.scrollWidth - innerWidth }
  })
  ok(`header ${w}px${cart ? ' with cart' : ''}`, !r.cut.length && !r.overlaps && r.scroll <= 0 && (w < 1280 || r.cta), JSON.stringify(r))
}

// Hover menus
await p.setViewportSize({ width: 1440, height: 900 })
await go('/')
const btn = (m) => `header nav button:has-text("${m}")`
const expanded = (m) => p.getAttribute(btn(m), 'aria-expanded')
for (const m of ['Career tracks', 'Courses', 'Finance & CIRO', 'Who we train', 'About']) {
  await p.hover(btn(m))
  await p.waitForTimeout(700)
  ok(`hover ${m}`, (await expanded(m)) === 'true')
}
await p.hover(btn('Career tracks'))
await p.waitForTimeout(700)
await p.screenshot({ path: `${OUT}/hover.png` })
await p.click(btn('About'))
ok('click keeps menu open', (await expanded('About')) === 'true')
await p.mouse.move(700, 850)
await p.waitForTimeout(700)
ok('leaving closes menu', (await expanded('About')) === 'false')
await p.focus(btn('Courses'))
await p.keyboard.press('Enter')
await p.waitForTimeout(150)
ok('keyboard opens', (await expanded('Courses')) === 'true')
await p.keyboard.press('Enter')
await p.waitForTimeout(150)
ok('keyboard closes', (await expanded('Courses')) === 'false')

// Contact form
await go('/contact-us')
const options = await p.$$eval('#country option', (o) => o.map((x) => x.textContent))
ok('all countries, no Other', options.length > 240 && !options.includes('Other'), String(options.length))
await p.type('#phone', 'abc604-555x0100')
ok('phone digits only', (await p.inputValue('#phone')) === '6045550100', await p.inputValue('#phone'))
await p.type('#email', 'bad@')
await p.waitForTimeout(1000)
ok('email error while typing', await p.isVisible('#email-error'))
await p.type('#email', 'x.com')
ok('email error clears', !(await p.isVisible('#email-error')))
await p.fill('#phone', '604')
await p.waitForTimeout(1000)
ok('phone error while typing', await p.isVisible('#phone-error'))
await p.screenshot({ path: `${OUT}/contact.png` })
await p.selectOption('#phone-code', 'IN')
await p.fill('#phone', '+91 98765 43210')
ok('pasted country code removed', (await p.inputValue('#phone')) === '9876543210')
let sent = ''
await p.route('**/contactus/v2/users', (r) => { sent = r.request().postData() ?? ''; return r.fulfill({ json: { success: true } }) })
await p.fill('#name', 'QC')
await p.fill('#email', 'qc@example.com')
await p.selectOption('#country', 'DE')
await p.selectOption('#program', { index: 1 })
await p.click('main form button[type=submit]')
await p.waitForTimeout(600)
ok('contact payload', sent.includes('+919876543210') && sent.includes('Germany'))

// Cart
await p.evaluate((c) => localStorage.setItem('qa-cart', c), CART)
let pay = ''
await p.route('**/lmscourses/v2/checkout*', (r) => { pay = r.request().postData() ?? ''; return r.fulfill({ json: { body: { message: 'Stopped by QC' } } }) })
await go('/checkout', '#co-phone')
await p.type('#co-email', 'foo')
await p.waitForTimeout(1000)
ok('cart email error while typing', await p.isVisible('#co-email-error'))
await p.type('#co-phone', '12ab')
await p.waitForTimeout(1000)
ok('cart phone error while typing', await p.isVisible('#co-phone-error'), await p.inputValue('#co-phone'))
await p.screenshot({ path: `${OUT}/cart.png` })
for (const [id, v] of [['#co-first', 'Test'], ['#co-last', 'QC'], ['#co-address', '1 Test St'], ['#co-city', 'Kelowna'], ['#co-state', 'BC'], ['#co-postcode', 'V1X 7L9']]) await p.fill(id, v)
await p.fill('#co-email', 'qc@example.com')
await p.fill('#co-phone', '6045550100')
await p.check('form input[type=checkbox]')
await p.click('button:has-text("Pay ")')
await p.waitForTimeout(600)
ok('cart payload', pay.includes('+16045550100'))
await p.evaluate(() => localStorage.setItem('qa-cart', ''))

// Every page in the sitemap
const urls = [...readFileSync(new URL('../public/sitemap.xml', import.meta.url), 'utf8').matchAll(/<loc>https:\/\/qacademy\.ca([^<]*)/g)].map((m) => m[1] || '/')
const BAD = /.{0,50}((?<![\d.])\b\d+ (CIRO|courses)\b|of \d+ courses|DP.?203|\bproud\b|thrilled|honou?red|—|Aadha|PAN card|Neha Chaudhary|partner colleges|forklift|student decks?|Professional Financial Planning Program|Strategic Financial Planning Course|CIRO[- ]approved|approved by CIRO|national regulatory|Medical Terminology|cert prep|Trusted by|17 to 60|before tax and (any )?exam fees|Life Insurance Licensing|two classes).{0,50}/i
const queue = [...urls]
const hits = []
const titles = {}
let done = 0
const worker = async () => {
  const pg = await ctx.newPage()
  watch(pg)
  while (queue.length) {
    const u = queue.shift()
    try {
      await pg.goto(BASE + u)
      await pg.waitForSelector('#main h1', { timeout: 20000 })
      await pg.waitForTimeout(150)
      const r = await pg.evaluate(() => ({ text: document.body.innerText + document.querySelector('meta[name=description]')?.content, title: document.title, over: document.documentElement.scrollWidth - innerWidth, links: [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')) }))
      done++
      const m = r.text.replace(/\s+/g, ' ').match(BAD)
      if (m) hits.push(`${u}: ${m[0]}`)
      if (r.over > 0) hits.push(`${u} scrolls sideways ${r.over}px`)
      ;(titles[r.title] ??= []).push(u)
      for (const l of r.links) if (/^\/careers/.test(l) || (/qacademy\.tech/.test(l) && !/dashboard-2/.test(l))) hits.push(`${u} link ${l}`)
    } catch (e) {
      hits.push(`${u} ERROR ${e.message.slice(0, 220)}`)
    }
  }
}
await Promise.all([worker(), worker(), worker(), worker()])
console.log(`pages checked ${done} of ${urls.length}`)
console.log([...new Set(hits)].slice(0, 45).join('\n') || 'no wording, link or layout problems')
console.log('duplicate titles', JSON.stringify(Object.entries(titles).filter(([, v]) => v.length > 1).slice(0, 8)))

// FAQ, Careers, screenshots
await go('/faq')
const faq = await p.$$eval('main dt', (qs) => qs.map((q) => { const a = q.nextElementSibling; return a && a.tagName === 'DD' && a.checkVisibility() ? a.textContent.length : 0 }))
ok('FAQ answers visible and filled', faq.length > 10 && faq.every((n) => n > 30), `${faq.length} questions`)
await go('/careers')
ok('careers hidden', /not|find|moved|exist/i.test(await p.textContent('#main h1')), await p.textContent('#main h1'))
for (const [u, f] of [['/career-tracks/data-analyst', 'track'], ['/start-here', 'start'], ['/how-to-enrol', 'enrol'], ['/courses/data-engineering-on-microsoft-azure', 'course'], ['/ciro', 'ciro'], ['/', 'home']]) {
  await go(u)
  await p.waitForTimeout(500)
  await p.screenshot({ path: `${OUT}/${f}.png`, fullPage: f === 'home' || f === 'enrol' })
}
await go('/courses')
await (await p.$('main ul.grid')).screenshot({ path: `${OUT}/grid.png` })
await p.setViewportSize({ width: 375, height: 812 })
for (const u of ['/', '/contact-us', '/courses', '/career-tracks/ai-at-work', '/start-here', '/how-to-enrol']) {
  await go(u)
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  ok(`mobile ${u}`, over <= 0, String(over))
  await p.screenshot({ path: `${OUT}/m${u.replaceAll('/', '-')}.png` })
}
await p.click('button[aria-label="Open menu"]')
await p.waitForTimeout(500)
await p.click('header .border-t button:has-text("Career tracks")')
await p.waitForTimeout(400)
ok('mobile menu opens on tap', await p.isVisible('header .border-t a:has-text("Data Analyst")'))
await p.screenshot({ path: `${OUT}/m-menu.png` })
console.log('script errors', JSON.stringify([...errors].slice(0, 10)))
await browser.close()
