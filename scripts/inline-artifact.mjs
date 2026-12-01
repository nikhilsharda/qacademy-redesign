// Turns dist-artifact/index.html into one self-contained page body for the Artifact host,
// which supplies its own <!doctype>/<html>/<head>/<body> skeleton.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = 'dist-artifact'
let html = readFileSync(join(dir, 'index.html'), 'utf8')
// The gallery names the artifact from its <title>, so the preview gets a short name; the live site keeps its SEO title.
const title = '<title>Q Academy Redesign</title>'
const desc = html.match(/<meta name="description"[^>]*>/)?.[0] ?? ''
const css = [...html.matchAll(/<link rel="stylesheet"[^>]*href="\/?([^"]+)"[^>]*>/g)].map((m) => readFileSync(join(dir, m[1]), 'utf8'))
const js = [...html.matchAll(/<script type="module"[^>]*src="\/?([^"]+)"[^>]*><\/script>/g)].map((m) => readFileSync(join(dir, m[1]), 'utf8').replace(/<\/script/gi, '<\\/script'))
const body = html.match(/<body[^>]*>(.*)<\/body>/s)[1].replace(/<script type="module"[^>]*><\/script>/g, '').trim()

const out = `${title}\n${desc}\n<style>${css.join('\n')}</style>\n${body}\n<script type="module">${js.join('\n')}</script>\n`
writeFileSync(join(dir, 'qacademy-preview.html'), out)
console.log(`qacademy-preview.html: ${(out.length / 1024 / 1024).toFixed(2)} MB`)
