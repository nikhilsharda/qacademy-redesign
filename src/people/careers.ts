// Careers page behaviour (ported from qacademy-careers/careers.html): role filters, the role
// drawer and the one-question-per-screen application. Applications post to the LMS careers form.
import { QA_ROLES, QA_TEAMS, type Role } from './roles'
import type { PeopleCtx } from './common'
import { submitApplication, SubmitError } from '../lib/lms'

type Draft = {
  name: string; email: string; cc: string; phone: string; city: string; country: string; auth: string
  file: File | null; linkedin: string; portfolio: string; story: string; notice: string; source: string; adjust: string
  consent: boolean; pool: boolean; done?: boolean
}
type ApplyRole = Pick<Role, 'id' | 'title'> & Partial<Role>

const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const daysAgo = (d: string) => Math.max(0, Math.round((Date.now() - new Date(d).getTime()) / 864e5))
const fmtPosted = (d: string) => { const n = daysAgo(d); return n === 0 ? 'Posted today' : n === 1 ? 'Posted yesterday' : `Posted ${n} days ago` }

export function initCareers(root: HTMLElement, overlays: HTMLElement, ctx: PeopleCtx, pageTitle: string) {
  const { signal } = ctx
  const roles = QA_ROLES, teams = QA_TEAMS
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => (root.querySelector<T>(s) || overlays.querySelector<T>(s))!
  const later = (fn: () => void, ms: number) => window.setTimeout(() => { if (!signal.aborted) fn() }, ms)
  // Keep the router's history state when we rewrite the URL.
  const replaceUrl = (url: string) => history.replaceState(history.state, '', url)

  /* ---------- Filters and list ---------- */
  const params = new URLSearchParams(location.search)
  const state = { q: '', team: teams[params.get('team') || ''] ? params.get('team')! : '', loc: '', type: '' }
  $('#heroCount').textContent = String(roles.length)
  const fillSel = (id: string, vals: string[]) => [...new Set(vals)].sort().forEach((v) => { const o = document.createElement('option'); o.textContent = v; $(id).appendChild(o) })
  fillSel('#fLoc', roles.map((r) => r.location)); fillSel('#fType', roles.map((r) => r.type))
  const chips = $('#chips')
  function drawChips() {
    const all: [string, string, number][] = [['', 'All teams', roles.length], ...Object.entries(teams).map(([k, t]) => [k, t.name, roles.filter((r) => r.team === k).length] as [string, string, number])]
    chips.innerHTML = ''
    all.forEach(([k, name, n]) => {
      if (k && !n) return
      const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'
      b.setAttribute('aria-pressed', String(state.team === k))
      b.innerHTML = `${esc(name)} <span class="n">${n}</span>`
      b.addEventListener('click', () => { state.team = k; drawChips(); drawList(); syncUrl() })
      chips.appendChild(b)
    })
  }
  function match(r: Role) {
    const q = state.q.trim().toLowerCase()
    const hay = [r.title, r.summary, r.about, teams[r.team].name, r.location, r.mode, r.type, ...r.bring, ...r.do].join(' ').toLowerCase()
    return (!q || q.split(/\s+/).every((w) => hay.includes(w))) && (!state.team || r.team === state.team) && (!state.loc || r.location === state.loc) && (!state.type || r.type === state.type)
  }
  function drawList() {
    const list = $('#roleList'), res = roles.filter(match).sort((a, b) => b.posted.localeCompare(a.posted))
    $('#count').innerHTML = `Showing <b>${res.length}</b> of ${roles.length} roles`
    if (!res.length) {
      list.innerHTML = '<li class="empty"><i class="ph ph-binoculars"></i><h3>No roles match that search.</h3><p class="body">Try a broader search, or join the talent pool and we will contact you when something fits.</p><div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center"><button class="btn btn-ghost btn-sm" type="button" id="clearF">Clear filters</button><button class="btn btn-primary btn-sm" type="button" data-apply="general">Join the talent pool</button></div></li>'
      $('#clearF').addEventListener('click', () => {
        Object.assign(state, { q: '', team: '', loc: '', type: '' })
        $<HTMLInputElement>('#q').value = ''; $<HTMLSelectElement>('#fLoc').value = ''; $<HTMLSelectElement>('#fType').value = ''
        drawChips(); drawList(); syncUrl()
      })
      return
    }
    list.innerHTML = res.map((r) => `<li><button class="role" type="button" data-role="${r.id}">
      <div><h3>${esc(r.title)}${daysAgo(r.posted) <= 7 ? '<span class="new">New</span>' : ''}</h3><p>${esc(r.summary)}</p>
      <div class="tags"><span><i class="ph ${teams[r.team].icon}"></i>${esc(teams[r.team].name)}</span><span><i class="ph ph-map-pin"></i>${esc(r.location)}, ${esc(r.mode)}</span><span><i class="ph ph-clock"></i>${esc(r.type)}</span><span><i class="ph ph-calendar-blank"></i>${fmtPosted(r.posted)}</span></div></div>
      <span class="go" aria-hidden="true"><i class="ph ph-arrow-right"></i></span></button></li>`).join('')
  }
  function syncUrl() {
    const p = new URLSearchParams(); if (state.team) p.set('team', state.team)
    replaceUrl(location.pathname + (p.toString() ? `?${p}` : '') + location.hash)
  }
  let qT: number | undefined
  $('#q').addEventListener('input', (e) => { clearTimeout(qT); const v = (e.target as HTMLInputElement).value; qT = later(() => { state.q = v; drawList() }, 120) })
  $('#q').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#roles').scrollIntoView() })
  $('#fLoc').addEventListener('change', (e) => { state.loc = (e.target as HTMLSelectElement).value; drawList() })
  $('#fType').addEventListener('change', (e) => { state.type = (e.target as HTMLSelectElement).value; drawList() })
  drawChips(); drawList()
  if (state.team) later(() => $('#roles').scrollIntoView(), 300)

  /* ---------- Drawer ---------- */
  const drawer = $('#drawer'), scrim = $('#scrim')
  let openRole: Role | null = null, lastFocus: HTMLElement | null = null
  const li = (arr: string[]) => `<ul>${arr.map((x) => `<li><i class="ph ph-check-circle"></i><span>${esc(x)}</span></li>`).join('')}</ul>`
  function openDrawer(id: string, push = true) {
    const r = roles.find((x) => x.id === id); if (!r) return
    openRole = r; lastFocus = document.activeElement as HTMLElement
    $('#drTeam').textContent = teams[r.team].name
    $('#drBody').innerHTML = `<h2 id="drTitle">${esc(r.title)}</h2><p class="lede">${esc(r.summary)}</p>
      <div class="facts-grid"><div><small>Location</small><b>${esc(r.location)}</b></div><div><small>Work style</small><b>${esc(r.mode)}</b></div><div><small>Type</small><b>${esc(r.type)}</b></div><div><small>Experience</small><b>${esc(r.experience)}</b></div></div>
      <p class="body">${esc(r.about)}</p>
      <h3>What you will do</h3>${li(r.do)}
      <h3>What you bring</h3>${li(r.bring)}
      ${r.nice && r.nice.length ? `<h3>Nice to have</h3>${li(r.nice)}` : ''}
      <div class="dr-note"><i class="ph ph-info"></i><span>Missing a point or two from the list? Apply anyway. We hire for potential, and research consistently shows great candidates rule themselves out too early.</span></div>
      <p style="color:var(--muted);font-size:.9rem;margin-top:18px">${fmtPosted(r.posted)}. Compensation is shared in your first conversation.</p>`
    $('#drBody').scrollTop = 0
    drawer.removeAttribute('inert'); drawer.setAttribute('aria-hidden', 'false')
    drawer.classList.add('open'); scrim.classList.add('open'); document.body.style.overflow = 'hidden'
    if (push) replaceUrl(`${location.pathname}${location.search}#role=${r.id}`)
    document.title = `${r.title} | Careers at Q Academy`
    later(() => $('#drClose').focus(), 60)
  }
  function closeDrawer() {
    drawer.classList.remove('open'); scrim.classList.remove('open'); document.body.style.overflow = ''
    drawer.setAttribute('aria-hidden', 'true'); drawer.setAttribute('inert', '')
    replaceUrl(location.pathname + location.search)
    document.title = pageTitle
    lastFocus?.focus()
  }
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement
    const b = t.closest<HTMLElement>('[data-role]'); if (b) openDrawer(b.dataset.role!)
    const a = t.closest<HTMLElement>('[data-apply]'); if (a) openApply(a.dataset.apply!)
  }, { signal })
  $('#drClose').addEventListener('click', closeDrawer); scrim.addEventListener('click', closeDrawer)
  $('#drApply').addEventListener('click', () => openRole && openApply(openRole.id))
  overlays.querySelectorAll<HTMLElement>('[data-rshare]').forEach((b) => b.addEventListener('click', () => openRole &&
    ctx.share(b.dataset.rshare!, ctx.shareUrl('/careers', `role=${openRole.id}`), `Q Academy is hiring: ${openRole.title} (${openRole.location})`)))
  root.querySelectorAll<HTMLElement>('[data-share]').forEach((b) => b.addEventListener('click', () =>
    ctx.share(b.dataset.share!, ctx.shareUrl('/careers'), 'Q Academy is hiring in Vancouver, Calgary and Toronto')))
  const fromHash = () => { const m = location.hash.match(/role=([\w-]+)/); if (m) openDrawer(m[1], false) }
  fromHash()
  window.addEventListener('hashchange', fromHash, { signal })

  /* ---------- Apply flow ---------- */
  const apply = $('#apply'), form = $<HTMLFormElement>('#aStep'), bar = $('#aBar')
  let A: Draft | null = null, roleForApply: ApplyRole | null = null, idx = 0, dir = 1
  const draftKey = (id: string) => `qa-apply-${id}`
  const blank = (): Draft => ({ name: '', email: '', cc: '+1', phone: '', city: '', country: 'Canada', auth: '', file: null, linkedin: '', portfolio: '', story: '', notice: '', source: '', adjust: '', consent: false, pool: true })

  type Step = { key: string; kicker: string | (() => string); q: string; help?: string; body: () => string; check: () => string[] | null; cta?: string }
  const D = () => A!
  const steps: Step[] = [
    { key: 'name', kicker: "Let's start simple", q: 'What should we call you?', body: () => `
        <div class="field" data-f="name"><label for="f-name">Full name</label><input class="inp" id="f-name" name="name" autocomplete="name" value="${esc(D().name)}"><span class="msg"><i class="ph ph-warning-circle"></i>Please add your name.</span></div>`,
      check: () => D().name.trim().length > 1 ? null : ['name'] },
    { key: 'contact', kicker: () => `Nice to meet you, ${esc(D().name.trim().split(' ')[0])}`, q: 'How can we reach you?', help: 'We only use these to talk to you about this application.', body: () => `
        <div class="field" data-f="email"><label for="f-email">Email</label><input class="inp" id="f-email" name="email" type="email" autocomplete="email" inputmode="email" value="${esc(D().email)}"><span class="msg"><i class="ph ph-warning-circle"></i>That email does not look right yet.</span></div>
        <div class="field" data-f="phone"><label for="f-phone">Phone</label><div class="phone"><select name="cc" aria-label="Country code">${['+1', '+91', '+44', '+971'].map((c) => `<option ${D().cc === c ? 'selected' : ''}>${c}</option>`).join('')}</select><input class="inp" id="f-phone" name="phone" type="tel" autocomplete="tel-national" inputmode="tel" value="${esc(D().phone)}"></div><span class="msg"><i class="ph ph-warning-circle"></i>Please add a phone number with at least 7 digits.</span></div>`,
      check: () => { const e: string[] = []; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(D().email.trim())) e.push('email'); if (D().phone.replace(/\D/g, '').length < 7) e.push('phone'); return e.length ? e : null } },
    { key: 'where', kicker: 'Location', q: 'Where are you based?', body: () => `
        <div class="row2">
          <div class="field" data-f="city"><label for="f-city">City</label><input class="inp" id="f-city" name="city" autocomplete="address-level2" value="${esc(D().city)}"><span class="msg"><i class="ph ph-warning-circle"></i>Please add your city.</span></div>
          <div class="field"><label for="f-country">Country</label><select id="f-country" name="country" autocomplete="country-name">${['Canada', 'India', 'United Arab Emirates', 'United Kingdom', 'United States', 'Other'].map((c) => `<option ${D().country === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
        </div>
        <div class="field" data-f="auth"><span class="lbl" id="auth-l">Are you legally allowed to work in ${esc(roleForApply!.country || 'Canada')}?</span>
          <div class="choice" role="radiogroup" aria-labelledby="auth-l">${['Yes', 'I would need sponsorship', 'Not sure'].map((v) => `<label><input type="radio" name="auth" value="${v}" ${D().auth === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div>
          <span class="msg"><i class="ph ph-warning-circle"></i>Please choose one option.</span></div>`,
      check: () => { const e: string[] = []; if (!D().city.trim()) e.push('city'); if (!D().auth) e.push('auth'); return e.length ? e : null } },
    { key: 'work', kicker: 'Your work', q: 'Show us what you have done.', help: 'A CV is required. Links are optional, but they help.', body: () => `
        <div class="field" data-f="file"><span class="lbl">CV or resume</span>
          ${D().file ? `<div class="file-chip"><i class="ph ph-file-text"></i><div><b>${esc(D().file!.name)}</b><small>${(D().file!.size / 1024 / 1024).toFixed(2)} MB</small></div><button type="button" id="rmFile" aria-label="Remove file"><i class="ph ph-trash"></i></button></div>`
            : '<label class="drop" id="drop"><i class="ph ph-upload-simple"></i><b>Drop your CV here, or browse</b><small>PDF, DOC or DOCX, up to 5 MB</small><input type="file" id="f-file" accept=".pdf,.doc,.docx" class="sr-only"></label>'}
          <span class="msg" id="fileMsg"><i class="ph ph-warning-circle"></i><span>Please attach your CV.</span></span></div>
        <div class="field" data-f="linkedin"><label for="f-li">LinkedIn profile <span class="opt-tag">(optional)</span></label><input class="inp" id="f-li" name="linkedin" type="url" inputmode="url" placeholder="linkedin.com/in/your-name" value="${esc(D().linkedin)}"><span class="msg"><i class="ph ph-warning-circle"></i>That does not look like a LinkedIn link.</span></div>
        <div class="field"><label for="f-pf">Portfolio, GitHub or sample lesson <span class="opt-tag">(optional)</span></label><input class="inp" id="f-pf" name="portfolio" type="url" inputmode="url" placeholder="https://" value="${esc(D().portfolio)}"></div>`,
      check: () => { const e: string[] = []; if (!D().file) e.push('file'); if (D().linkedin && !/linkedin\.com\//i.test(D().linkedin)) e.push('linkedin'); return e.length ? e : null } },
    { key: 'story', kicker: 'Our favourite question', q: 'Tell us about a time you explained something hard.', help: 'An employer, a funder, a teammate: who was it for, and what did you change so it finally landed? A few honest sentences beat a polished essay.', body: () => `
        <div class="field" data-f="story"><label for="f-story" class="sr-only">Your answer</label><textarea id="f-story" name="story" maxlength="1200" placeholder="Last year an HR director could not see why…">${esc(D().story)}</textarea>
          <div class="hint"><span>At least 80 characters</span><span id="cc">${D().story.length} / 1200</span></div>
          <span class="msg"><i class="ph ph-warning-circle"></i>Just a little more, at least 80 characters.</span></div>`,
      check: () => D().story.trim().length >= 80 ? null : ['story'] },
    { key: 'logistics', kicker: 'Almost there', q: 'A few practical details.', body: () => `
        <div class="field" data-f="notice"><span class="lbl" id="np-l">When could you start?</span>
          <div class="choice" role="radiogroup" aria-labelledby="np-l">${['Immediately', 'Within 15 days', 'Within 30 days', '60 days or more'].map((v) => `<label><input type="radio" name="notice" value="${v}" ${D().notice === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div>
          <span class="msg"><i class="ph ph-warning-circle"></i>Please choose one option.</span></div>
        <div class="field"><span class="lbl" id="src-l">How did you hear about us? <span class="opt-tag">(optional)</span></span>
          <div class="choice" role="radiogroup" aria-labelledby="src-l">${['LinkedIn', 'A friend or colleague', 'Q Academy learner', 'Job board', 'Other'].map((v) => `<label><input type="radio" name="source" value="${v}" ${D().source === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></div>
        <div class="field"><label for="f-adj">Do you need any adjustments for interviews? <span class="opt-tag">(optional)</span></label><input class="inp" id="f-adj" name="adjust" placeholder="For example extra time, captions or a written format" value="${esc(D().adjust)}"></div>`,
      check: () => D().notice ? null : ['notice'] },
    { key: 'review', kicker: 'Review', q: 'Check everything looks right.', body: () => `
        <div class="review">
          ${([['Name', D().name, 0], ['Email', D().email, 1], ['Phone', `${D().cc} ${D().phone}`, 1], ['Location', `${D().city}, ${D().country}`, 2], ['Work rights', D().auth, 2], ['CV', D().file ? D().file!.name : '', 3], ['LinkedIn', D().linkedin || 'Not added', 3], ['Your story', D().story.length > 90 ? `${D().story.slice(0, 90)}…` : D().story, 4], ['Start date', D().notice, 5]] as [string, string, number][])
            .map(([k, v, s]) => `<div><small>${k}</small><span>${esc(v)}</span><button type="button" data-goto="${s}" aria-label="Edit ${k}">Edit</button></div>`).join('')}
        </div>
        <div class="field" data-f="consent"><label class="check"><input type="checkbox" name="consent" ${D().consent ? 'checked' : ''}><span>I agree that Q Academy may process my details to assess my application, as described in the <a href="/privacy-policy" target="_blank" rel="noopener">privacy policy</a>. I confirm the information is accurate.</span></label><span class="msg"><i class="ph ph-warning-circle"></i>We need your consent to process the application.</span></div>
        <label class="check"><input type="checkbox" name="pool" ${D().pool ? 'checked' : ''}><span>Keep my details for 12 months so you can contact me about other roles.</span></label>`,
      check: () => D().consent ? null : ['consent'], cta: 'Send application' },
  ]

  function save() {
    if (!roleForApply || !A) return
    const { file, ...rest } = A
    ctx.store.set(draftKey(roleForApply.id), JSON.stringify({ ...rest, fileMeta: file ? { name: file.name, size: file.size } : null, idx }))
  }
  let applyFocus: HTMLElement | null = null
  apply.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !apply.classList.contains('open')) return
    const focusables = [...apply.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
    if (!focusables.length) return
    const first = focusables[0], last = focusables[focusables.length - 1]
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }, { signal })
  function openApply(id: string) {
    roleForApply = id === 'general' ? { id: 'general', title: 'Talent pool', location: '', team: '' } : roles.find((r) => r.id === id) || null
    if (!roleForApply) return
    applyFocus = drawer.classList.contains('open') ? lastFocus : (document.activeElement as HTMLElement | null)
    let d: (Partial<Draft> & { idx?: number; fileMeta?: unknown }) | null = null
    try { d = JSON.parse(ctx.store.get(draftKey(roleForApply.id)) || 'null') } catch { /* bad draft */ }
    A = Object.assign(blank(), d || {}); A.file = null
    idx = d && d.idx && d.idx < steps.length ? d.idx : 0
    if (d && d.fileMeta && idx > 3) idx = 3 // files cannot be restored from a draft, so return to the upload step
    $('#aRole').innerHTML = `Applying for <b>${esc(roleForApply.title)}</b>`
    if (drawer.classList.contains('open')) { drawer.classList.remove('open'); scrim.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); drawer.setAttribute('inert', '') }
    apply.setAttribute('aria-hidden', 'false'); apply.removeAttribute('inert')
    apply.classList.add('open'); document.body.style.overflow = 'hidden'
    if (d && idx > 0) ctx.toast('Welcome back. We saved your progress.', 'ph-floppy-disk')
    draw()
    later(() => $('#aClose').focus(), 60)
  }
  function closeApply() {
    if (A && !A.done) save()
    apply.classList.remove('open'); apply.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''
    document.title = pageTitle
    applyFocus?.focus()
    if (A && !A.done && (A.name || A.email)) ctx.toast('Progress saved on this device', 'ph-floppy-disk')
  }
  $('#aClose').addEventListener('click', closeApply)
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return
    if (apply.classList.contains('open')) closeApply(); else if (drawer.classList.contains('open')) closeDrawer()
  }, { signal })

  function collect() {
    const fd = new FormData(form), a = D() as unknown as Record<string, unknown>
    ;['name', 'email', 'cc', 'phone', 'city', 'country', 'linkedin', 'portfolio', 'story', 'adjust'].forEach((k) => { if (fd.has(k)) a[k] = fd.get(k) })
    ;['auth', 'notice', 'source'].forEach((k) => { if (form.querySelector(`[name="${k}"]`)) a[k] = fd.get(k) || '' })
    if (form.querySelector('[name="consent"]')) a.consent = !!fd.get('consent')
    if (form.querySelector('[name="pool"]')) a.pool = !!fd.get('pool')
  }
  function draw() {
    if (D().done) return drawDone()
    const s = steps[idx]
    bar.style.width = `${(idx / steps.length) * 100}%`
    const kicker = typeof s.kicker === 'function' ? s.kicker() : s.kicker
    form.className = `a-step${dir < 0 ? ' back' : ''}`
    form.innerHTML = `<span class="a-kicker"><i class="ph ph-chat-circle-dots"></i>${kicker}</span><h2 class="a-q" tabindex="-1">${s.q}</h2>${s.help ? `<p class="a-help">${s.help}</p>` : ''}${s.body()}
      <div class="a-nav">${idx > 0 ? '<button type="button" class="btn btn-ghost a-back" id="aPrev"><i class="ph ph-arrow-left"></i> Back</button>' : ''}
      <button type="submit" class="btn btn-primary">${s.cta || 'Continue'} <i class="ph ${s.cta ? 'ph-paper-plane-tilt' : 'ph-arrow-right'}"></i></button>
      <span class="kbd">${s.key === 'review' ? '' : s.key === 'story' ? 'or press <kbd>Ctrl</kbd> + <kbd>Enter</kbd>' : 'or press <kbd>Enter</kbd>'}</span></div>`
    void form.offsetWidth
    const first = form.querySelector<HTMLElement>('input:not([type=file]):not([type=radio]):not([type=checkbox]), textarea')
    later(() => (first && matchMedia('(min-width: 700px)').matches ? first : form.querySelector<HTMLElement>('.a-q')!).focus({ preventScroll: true }), 50)
    form.querySelector('#aPrev')?.addEventListener('click', () => { collect(); dir = -1; idx--; save(); draw() })
    form.querySelectorAll<HTMLElement>('[data-goto]').forEach((b) => b.addEventListener('click', () => { collect(); dir = -1; idx = +b.dataset.goto!; draw() }))
    form.querySelectorAll('.choice input').forEach((i) => i.addEventListener('change', () => { collect(); i.closest('.field')?.classList.remove('err') }))
    form.querySelectorAll('.inp, textarea').forEach((i) => i.addEventListener('input', () => { i.closest('.field')?.classList.remove('err') }))
    const ta = form.querySelector('textarea')
    if (ta) {
      ta.addEventListener('input', () => { form.querySelector('#cc')!.textContent = `${ta.value.length} / 1200` })
      ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); form.requestSubmit() } })
    }
    wireFile()
  }
  function wireFile() {
    const drop = form.querySelector<HTMLElement>('#drop'), input = form.querySelector<HTMLInputElement>('#f-file'), rm = form.querySelector('#rmFile')
    if (rm) rm.addEventListener('click', () => { D().file = null; collect(); draw() })
    if (!drop || !input) return
    const take = (f: File) => {
      const ok = /\.(pdf|docx?)$/i.test(f.name) && f.size <= 5 * 1024 * 1024
      if (!ok) {
        const fld = drop.closest('.field')!
        fld.classList.add('err')
        fld.querySelector('#fileMsg span')!.textContent = f.size > 5 * 1024 * 1024 ? 'That file is over 5 MB. Try a smaller PDF.' : 'Please use a PDF, DOC or DOCX file.'
        return
      }
      collect(); D().file = f; draw()
    }
    input.addEventListener('change', () => input.files?.[0] && take(input.files[0]))
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click() } })
    ;['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over') }))
    ;['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over') }))
    drop.addEventListener('drop', (e) => { const f = (e as DragEvent).dataTransfer?.files[0]; if (f) take(f) })
  }
  form.addEventListener('keydown', (e) => {
    const t = e.target as HTMLInputElement
    if (e.key === 'Enter' && t.tagName === 'INPUT' && t.type !== 'checkbox') { e.preventDefault(); form.requestSubmit() }
  })
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); collect()
    const errs = steps[idx].check()
    form.querySelectorAll('.field').forEach((f) => f.classList.remove('err'))
    if (errs) {
      errs.forEach((k) => form.querySelector(`[data-f="${k}"]`)?.classList.add('err'))
      form.querySelector<HTMLElement>('.field.err input, .field.err textarea, .field.err .drop')?.focus()
      return
    }
    if (idx < steps.length - 1) { dir = 1; idx++; save(); draw(); return }
    const btn = form.querySelector<HTMLButtonElement>('[type=submit]')!
    btn.disabled = true; btn.innerHTML = 'Sending <i class="ph ph-circle-notch"></i>'
    const a = D(), r = roleForApply!
    // The LMS careers form takes role, name, email, phone, date and résumé; the rest of the answers travel with the role text.
    const lines = [
      `${r.title}${r.id === 'general' ? '' : ` (${r.location})`}`,
      `Based in: ${a.city}, ${a.country}`,
      `Work rights: ${a.auth}`,
      `Start: ${a.notice}`,
    ]
    if (a.linkedin) lines.push(`LinkedIn: ${a.linkedin}`)
    if (a.portfolio) lines.push(`Portfolio: ${a.portfolio}`)
    if (a.source) lines.push(`Heard about us: ${a.source}`)
    if (a.adjust) lines.push(`Interview adjustments: ${a.adjust}`)
    lines.push(`Keep on file for 12 months: ${a.pool ? 'yes' : 'no'}`, '', `Explained something hard: ${a.story}`)
    const details = lines.join('\n')
    try {
      await submitApplication({ role: details, name: a.name, email: a.email, phone: `${a.cc} ${a.phone}`, resume: a.file! })
    } catch (err) {
      btn.disabled = false; btn.innerHTML = 'Try again <i class="ph ph-arrow-clockwise"></i>'
      ctx.toast(err instanceof SubmitError ? err.message : 'Something went wrong. Your answers are safe, please try again.', 'ph-warning-circle')
      return
    }
    if (signal.aborted) return
    a.done = true
    ctx.store.del(draftKey(r.id)); drawDone()
  })
  function drawDone() {
    bar.style.width = '100%'
    const a = D(), first = esc(a.name.trim().split(' ')[0])
    const shareText = roleForApply!.id === 'general' ? 'I just joined the Q Academy talent pool.' : `I just applied for ${roleForApply!.title} at Q Academy.`
    form.className = 'a-step'
    form.innerHTML = `<div class="done-ring"><i class="ph ph-check"></i></div>
      <h2 class="a-q" tabindex="-1">Thank you, ${first}. We have it.</h2>
      <p class="a-help" style="margin:0">Your application for <b>${esc(roleForApply!.title)}</b> is with our people team.</p>
      <ul class="next-list"><li><i class="ph ph-envelope-simple-open"></i><span>A real person reads every application. You will hear from us within 10 working days.</span></li>
      <li><i class="ph ph-shield-check"></i><span>We never ask candidates for payment at any stage of hiring.</span></li>
      <li><i class="ph ph-books"></i><span>While you wait, see how the team works on <a href="/life-at-qacademy">Life at Q Academy</a>.</span></li></ul>
      <div class="a-nav"><button type="button" class="btn btn-ghost" id="doneShare"><i class="ph ph-linkedin-logo"></i> Tell your network</button><button type="button" class="btn btn-primary" id="doneClose">Back to roles</button></div>`
    later(() => form.querySelector<HTMLElement>('.a-q')!.focus(), 50)
    form.querySelector('#doneShare')!.addEventListener('click', () => ctx.share('linkedin', ctx.shareUrl('/careers'), shareText))
    form.querySelector('#doneClose')!.addEventListener('click', () => { closeApply(); A = null })
    // The Life link inside the overlay should close it and route in-app.
    form.querySelector('a[href="/life-at-qacademy"]')!.addEventListener('click', (e) => { e.preventDefault(); closeApply(); ctx.navigate('/life-at-qacademy') })
  }

  signal.addEventListener('abort', () => { document.body.style.overflow = ''; clearTimeout(qT) })
}
