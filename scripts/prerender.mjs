// Prerenders every route in public/sitemap.xml to static HTML so search engines, AI crawlers and
// social previews see real content, titles and JSON-LD without running JavaScript. Also writes
// dist/404.html, which Vercel serves with a real 404 status for unknown URLs.
// Needs a Chromium: Playwright's cache, or CHROMIUM_PATH (the Docker build sets it to Alpine's
// chromium). Where none exists it skips with a warning and the site still works as a single-page app.
import { createServer } from 'node:http'
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from 'node:fs'
import { dirname, extname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = resolve(ROOT, 'dist')
const DIST_ROOT = DIST + sep
const ORIGIN = process.env.SITE_URL || 'https://qacademy.ca'

let chromium
try {
  ;({ chromium } = await import('playwright-core'))
  if (!existsSync(process.env.CHROMIUM_PATH || chromium.executablePath())) throw new Error('no browser')
} catch {
  console.warn('prerender: no local Chromium, skipping (site will run as a single-page app)')
  process.exit(0)
}

const shell = readFileSync(join(DIST, 'index.html'), 'utf8')
const TYPES = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain' }

// Static server over dist that answers every unknown path with the untouched app shell.
// API calls go to the deployed functions so pages are rendered with live LMS data; if that fails
// the app falls back to its bundled snapshot.
const API = process.env.PRERENDER_API || ORIGIN
const server = createServer(async (req, res) => {
  let path
  try {
    path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  } catch {
    res.writeHead(400).end('Bad request')
    return
  }
  const file = resolve(DIST, path.replace(/^\/+/, ''))
  if (file !== DIST && !file.startsWith(DIST_ROOT)) {
    res.writeHead(403).end('Forbidden')
    return
  }
  if (path.startsWith('/api/')) {
    try {
      const r = await fetch(API + req.url, { signal: AbortSignal.timeout(20000) })
      const body = Buffer.from(await r.arrayBuffer())
      if (!res.headersSent) res.writeHead(r.status, { 'content-type': r.headers.get('content-type') ?? 'application/json' })
      res.end(body)
    } catch {
      if (!res.headersSent) res.writeHead(502)
      res.end()
    }
    return
  }
  if (path !== '/' && existsSync(file) && statSync(file).isFile()) {
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    res.end(readFileSync(file))
    return
  }
  res.writeHead(200, { 'content-type': 'text/html' }).end(shell)
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`

const routes = [...readFileSync(join(ROOT, 'public/sitemap.xml'), 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(ORIGIN, '') || '/')
// Pages that are live before the next `npm run data` writes them into the sitemap.
for (const r of ['/careers']) if (!routes.includes(r)) routes.push(r)
routes.push('/__not-found__')

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox', '--disable-dev-shm-usage'] } : {})
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
let done = 0
let failed = 0

async function render(route) {
  const page = await context.newPage()
  try {
    await page.goto(base + route, { waitUntil: 'networkidle', timeout: 30000 })
    await page.waitForSelector('#main h1', { timeout: 15000 })
    let html = await page.evaluate(() => {
      // Drop things that only make sense at runtime.
      document.querySelectorAll('[aria-busy="true"], [data-noprerender]').forEach((n) => n.remove())
      return '<!doctype html>\n' + document.documentElement.outerHTML
    })
    html = html.replaceAll(base, '')
    if (route === '/__not-found__') html = html.replace(/<link rel="canonical"[^>]*>/, '').replace(/<meta property="og:url"[^>]*>/, '')
    const out = route === '/__not-found__' ? join(DIST, '404.html') : route === '/' ? join(DIST, 'index.html') : join(DIST, route, 'index.html')
    mkdirSync(dirname(out), { recursive: true })
    writeFileSync(out, html)
  } catch (e) {
    failed++
    console.warn(`prerender: ${route} failed: ${e.message.split('\n')[0]}`)
  } finally {
    await page.close()
    done++
  }
}

// Home is rendered last so the shell served for other routes stays the empty one.
const queue = routes.filter((r) => r !== '/')
const workers = Array.from({ length: 6 }, async () => {
  while (queue.length) await render(queue.shift())
})
await Promise.all(workers)
await render('/')

await browser.close()
server.close()
console.log(`prerender: ${done - failed}/${done} pages written`)
if (failed) process.exitCode = 1
