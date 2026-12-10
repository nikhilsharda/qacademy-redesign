// Life at Q Academy page behaviour (ported from qacademy-careers/life-at-qacademy.html).
import { QA_ROLES, QA_TEAMS } from './roles'
import { reduceMotion, type PeopleCtx } from './common'

const px = (id: number) => `/media/people/${id}.jpg`

export function initLife(root: HTMLElement, ctx: PeopleCtx) {
  const { signal } = ctx
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!
  const reduce = reduceMotion()
  const later = (fn: () => void, ms: number) => window.setTimeout(() => { if (!signal.aborted) fn() }, ms)

  /* Hero: typed questions */
  const asks = ['Who learns from this?', 'What would a beginner miss?', 'What is the smallest useful version?', 'Who else should know this?', 'Did it change something?']
  const askEl = $('askText')
  if (!reduce) {
    let i = 0
    const type = (s: string, n = 0) => { askEl.textContent = s.slice(0, n); if (n < s.length) later(() => type(s, n + 1), 38); else later(erase, 2400) }
    const erase = () => { const s = askEl.textContent || ''; if (s.length) { askEl.textContent = s.slice(0, -1); later(erase, 18) } else { i = (i + 1) % asks.length; type(asks[i]) } }
    later(erase, 2600)
  }

  /* Values */
  const values = [
    { q: 'Who learns from this?', v: 'Learners first', img: 5905709, alt: 'A learner studies on a video call with her trainer',
      text: 'Every decision starts with the person studying at 11 pm after a full shift. If a change does not help them learn, finish or get hired, it waits.',
      see: ['Course changes come with a learner reason, not only a deadline', 'Trainers and engineers join real classes, not just reports about them'] },
    { q: 'What would a beginner miss?', v: 'Clarity over cleverness', img: 7092613, alt: 'A trainer explains a concept at the whiteboard',
      text: 'We teach first-time coders and senior managers in the same week. Plain language wins, in our courses, our docs and our meetings.',
      see: ['Jargon gets a definition or gets cut', 'We test material on someone outside the team before it ships'] },
    { q: 'What is the smallest useful version?', v: 'Ship, then sharpen', img: 3184360, alt: 'A small team reviews work in progress together',
      text: 'We put work in front of learners early and improve it with what we hear. A real reaction beats a perfect plan.',
      see: ['Unfinished work is welcome at demo day', 'Every launch has a review date on the calendar'] },
    { q: 'Who else should know this?', v: 'Teach what you learn', img: 1181467, alt: 'Code on a laptop screen during a pairing session',
      text: 'An academy should learn faster than anyone. Whatever you figure out, you write down or teach back, so the whole team gets smarter.',
      see: ['Decisions and how-tos live in shared docs', 'Everyone runs one internal session each quarter'] },
    { q: 'Did it change something for someone?', v: 'Own the outcome', img: 8199562, alt: 'A group of learners celebrate finishing a course',
      text: 'We count outcomes, not activity: completions, new skills, jobs and promotions. You own your work through to the result.',
      see: ['Teams share their outcome numbers every month', 'Mistakes get a blameless review, then a fix'] },
  ]
  const list = $('qlist'), body = $('qbody'), img = $<HTMLImageElement>('qimg')
  values.forEach((v, i) => {
    const b = document.createElement('button')
    b.className = 'qbtn reveal'; b.style.setProperty('--i', String(i))
    b.setAttribute('role', 'tab'); b.id = `qtab${i}`; b.setAttribute('aria-controls', 'qpanel')
    b.innerHTML = '<span class="qq"></span><span class="qv"></span>'
    b.querySelector('.qq')!.textContent = v.q; b.querySelector('.qv')!.textContent = v.v
    b.addEventListener('click', () => selectValue(i))
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const n = (i + (e.key === 'ArrowDown' ? 1 : -1) + values.length) % values.length
        selectValue(n); (list.children[n] as HTMLElement).focus()
      }
    })
    list.appendChild(b)
  })
  values.forEach((v) => { const p = new Image(); p.src = px(v.img) })
  let cur = -1
  function render(i: number) {
    const v = values[i]
    body.innerHTML = '<span class="qlabel"></span><h3></h3><p class="body"></p><ul></ul>'
    body.querySelector('.qlabel')!.textContent = v.v
    body.querySelector('h3')!.textContent = v.q
    body.querySelector('p')!.textContent = v.text
    const ul = body.querySelector('ul')!
    v.see.forEach((s) => { const li = document.createElement('li'); li.innerHTML = '<i class="ph ph-check-circle"></i><span></span>'; li.querySelector('span')!.textContent = s; ul.appendChild(li) })
    img.src = px(v.img); img.alt = v.alt
  }
  function selectValue(i: number) {
    if (i === cur) return
    ;[...list.children].forEach((b, n) => { b.setAttribute('aria-selected', String(n === i)); (b as HTMLElement).tabIndex = n === i ? 0 : -1 })
    $('qpanel').setAttribute('aria-labelledby', `qtab${i}`)
    if (cur === -1 || reduce) { render(i); cur = i; return }
    body.classList.add('swap'); img.classList.add('swap')
    later(() => { render(i); body.classList.remove('swap'); img.onload = () => img.classList.remove('swap'); if (img.complete) img.classList.remove('swap') }, 220)
    cur = i
  }
  selectValue(0)

  /* A day, by team */
  const days: Record<string, { label: string; icon: string; items: [string, string, string][] }> = {
    employer: { label: 'Employer Partnerships', icon: 'ph-handshake', items: [
      ['8:30', 'Pipeline in the CRM', "Yesterday's meetings get logged with outcomes and a next step before the coffee cools."],
      ['10:00', 'Site visit', 'A fleet manager walks you through why new drivers keep failing their first safety audit.'],
      ['12:30', 'Grant check', 'The grants lead confirms the employer is likely eligible. Nobody promises funding yet.'],
      ['14:30', 'Proposal draft', 'It names the delivering college, the cohort size and the outcome the employer actually asked for.'],
      ['16:30', 'Post-cohort review', 'A hospitality client rates the last cohort and asks what comes next.'] ] },
    funding: { label: 'Government and Funding', icon: 'ph-bank', items: [
      ['8:30', 'Portal sweep', 'BC Bid, MERX and CanadaBuys get checked for anything that fits.'],
      ['10:00', 'Go or No-Go', 'One tender is a strong fit. Another gets a written no, with reasons.'],
      ['12:00', 'Eligibility review', "An employer's ETG paperwork is checked line by line against the checklist."],
      ['14:00', 'Writing block', 'The proposal narrative follows the evaluation criteria, section by section.'],
      ['16:30', 'Calendar check', 'Every milestone on every live submission is still on track, or flagged today.'] ] },
    programs: { label: 'Training Programs', icon: 'ph-graduation-cap', items: [
      ['9:00', 'Skills signal', 'Sales shares what three employers asked for this week that the catalogue cannot do yet.'],
      ['10:30', 'Instructor teach-back', 'A new cloud instructor runs 30 minutes for the team before meeting a real cohort.'],
      ['13:00', 'Regulation watch', 'A WorkSafeBC update gets read the same day and turned into a two-line brief for sales.'],
      ['14:30', 'Margin model', 'A first aid program is re-costed after a delivery partner changed its fees.'],
      ['16:00', 'Cohort review', 'Completion and satisfaction scores come in. One module gets a better example.'] ] },
    operations: { label: 'Sales Operations', icon: 'ph-chart-line-up', items: [
      ['8:00', 'Data quality pass', 'Duplicates merged, stale deals flagged, missing close dates sent to their owners.'],
      ['10:00', 'Monday report', 'Pipeline, revenue and conversion go to the VP with a written note on what changed.'],
      ['12:30', 'Forecast check', "Last quarter's forecast is set against actual results, and the gap is explained."],
      ['14:30', 'Account health', 'Renewal dates, satisfaction scores and open invoices across every employer.'],
      ['16:30', 'One useful insight', 'One finding the VP did not ask for, written up with a clear recommendation.'] ] },
  }
  const tabs = $('dayTabs'), tl = $('timeline')
  tl.setAttribute('role', 'tabpanel')
  Object.entries(days).forEach(([k, d]) => {
    const b = document.createElement('button')
    b.className = 'pill'; b.setAttribute('role', 'tab'); b.dataset.k = k
    b.innerHTML = `<i class="ph ${d.icon}"></i><span></span>`; b.querySelector('span')!.textContent = d.label
    b.addEventListener('click', () => setDay(k))
    tabs.appendChild(b)
  })
  tabs.addEventListener('keydown', (e) => {
    const btns = [...tabs.children] as HTMLButtonElement[]
    const i = btns.indexOf(document.activeElement as HTMLButtonElement)
    if (i < 0) return
    let next = -1
    if (e.key === 'ArrowRight') next = (i + 1) % btns.length
    else if (e.key === 'ArrowLeft') next = (i - 1 + btns.length) % btns.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = btns.length - 1
    if (next < 0) return
    e.preventDefault()
    btns[next].focus()
    if (btns[next].dataset.k) setDay(btns[next].dataset.k!)
  })
  let dayCur: string | null = null
  function paintDay(k: string) {
    tl.innerHTML = ''
    days[k].items.forEach(([t, h, p], i) => {
      const li = document.createElement('li'); li.style.setProperty('--i', String(i))
      li.innerHTML = '<time></time><h3></h3><p></p>'
      li.querySelector('time')!.textContent = t; li.querySelector('h3')!.textContent = h; li.querySelector('p')!.textContent = p
      tl.appendChild(li)
    })
  }
  function setDay(k: string) {
    if (k === dayCur) return
    ;[...tabs.children].forEach((b) => {
      const active = (b as HTMLElement).dataset.k === k
      b.setAttribute('aria-selected', String(active))
      ;(b as HTMLElement).tabIndex = active ? 0 : -1
    })
    if (!dayCur || reduce) { paintDay(k); dayCur = k; return }
    tl.classList.add('swap')
    later(() => { paintDay(k); tl.classList.add('swap'); requestAnimationFrame(() => requestAnimationFrame(() => tl.classList.remove('swap'))) }, 200)
    dayCur = k
  }
  setDay('employer')

  /* Quiz */
  const Q: { q: string; o: [string, string, string][] }[] = [
    { q: 'A friend is stuck on a big decision. You…', o: [
      ['ph-compass', 'Help them set the goal and the plan', 'leadership'],
      ['ph-address-book', 'Introduce them to the right person', 'employer'],
      ['ph-list-checks', 'Check the rules and the fine print', 'funding'],
      ['ph-table', 'Pull the numbers so they can see it clearly', 'operations'] ] },
    { q: 'Your best day at work ends with…', o: [
      ['ph-handshake', 'A signed deal with an employer', 'employer'],
      ['ph-seal-check', 'An approved grant or a winning bid', 'funding'],
      ['ph-lightbulb', 'A course that finally works the way it should', 'programs'],
      ['ph-trend-up', 'A team that beat its target', 'leadership'] ] },
    { q: 'Which tab would you open first?', o: [
      ['ph-calendar-dots', "Tomorrow's employer meetings", 'employer'],
      ['ph-file-text', 'A tender with a deadline on Friday', 'funding'],
      ['ph-chalkboard-teacher', 'Instructor feedback from the last cohort', 'programs'],
      ['ph-chart-bar', "This week's pipeline dashboard", 'operations'] ] },
  ]
  const blurbs: Record<string, string> = {
    leadership: "You set the direction and own the number. Our leaders build the team and the plan behind Q Academy's growth in Canada.",
    employer: 'You connect people and close loops. Employer Partnerships brings our training to companies across Canada, and keeps them coming back.',
    funding: 'You read the fine print so others do not have to. Government and Funding wins grants and public contracts, and keeps every file audit-ready.',
    programs: 'You care whether the course is actually good. Training Programs owns what we teach, who teaches it and whether it pays.',
    operations: 'You trust the data and say what it means. Sales Operations keeps the CRM honest and the forecast real.',
  }
  const quiz = $('quiz')
  let step = 0, picks: string[] = []
  function drawQuiz() {
    const steps = Q.map((_, i) => `<span class="${i <= step ? 'on' : ''}"></span>`).join('')
    if (step < Q.length) {
      const it = Q[step]
      quiz.innerHTML = `<div class="quiz-stage"><div class="quiz-top"><span>Question ${step + 1} of ${Q.length}</span><div class="quiz-steps" aria-hidden="true">${steps}</div></div><p class="quiz-q"></p><div class="opts"></div></div>`
      quiz.querySelector('.quiz-q')!.textContent = it.q
      const opts = quiz.querySelector('.opts')!
      it.o.forEach(([ic, label, team]) => {
        const b = document.createElement('button'); b.className = 'opt'; b.type = 'button'
        b.innerHTML = `<i class="ph ${ic}"></i><span></span>`; b.querySelector('span')!.textContent = label
        b.addEventListener('click', () => { picks.push(team); step++; drawQuiz(); quiz.querySelector('button')?.focus({ preventScroll: true }) })
        opts.appendChild(b)
      })
      return
    }
    const tally: Record<string, number> = {}
    picks.forEach((t) => { tally[t] = (tally[t] || 0) + 1 })
    const top = Object.keys(tally).sort((a, b) => tally[b] - tally[a] || picks.lastIndexOf(b) - picks.lastIndexOf(a))[0]
    const team = QA_TEAMS[top], n = QA_ROLES.filter((r) => r.team === top).length
    quiz.innerHTML = `<div class="quiz-stage quiz-result"><div class="team-ic"><i class="ph ${team.icon}"></i></div><p style="color:var(--sky);font-weight:500">You think like our</p><h3></h3><p class="blurb"></p><div class="row"><a class="btn btn-primary" href="/careers?team=${top}">${n ? `See ${n} matching role${n > 1 ? 's' : ''}` : 'Join the talent pool'} <i class="ph ph-arrow-right"></i></a><button class="btn btn-ghost" type="button" id="retake">Retake</button></div></div>`
    quiz.querySelector('h3')!.textContent = `${team.name} team`
    quiz.querySelector('.blurb')!.textContent = blurbs[top]
    $('retake').addEventListener('click', () => { step = 0; picks = []; drawQuiz() })
  }
  drawQuiz()

  /* Share */
  root.querySelectorAll<HTMLElement>('[data-share]').forEach((b) => b.addEventListener('click', () =>
    ctx.share(b.dataset.share!, ctx.shareUrl('/life-at-qacademy'), 'Life at Q Academy: how the team works, learns and grows')))
}
