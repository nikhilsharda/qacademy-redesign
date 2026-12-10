import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import PhoneField from './PhoneField'
import { emailError, fullPhone, phoneError } from '../lib/validate'
import { ciroLabelFor } from '../data/ciro'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUp, CheckCircle, Headset, SealCheck, Sparkle, X } from '@phosphor-icons/react'
import { answer, HANDOFF, STARTERS, type Answer } from '../lib/askq'
import { cad, coursePath, hoursLabel } from '../lib/catalog'
import { SubmitError, submitEnquiry } from '../lib/lms'
import { track } from '../lib/analytics'

type Msg = { id: number; from: 'q' | 'me'; text: string; a?: Answer }

const ease = [0.16, 1, 0.3, 1] as const
let nextId = 1

function QMark({ size = 32 }: { size?: number }) {
  return (
    <span
      className="relative flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1a8fe0] to-[#0c2340] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,.25)]"
      style={{ width: size, height: size, fontSize: size * 0.48 }}
      aria-hidden
    >
      Q
    </span>
  )
}

/** "Ask Q": the site assistant. A launcher in the corner opens a chat panel on every page. */
export default function AskQ() {
  const [open, setOpen] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [typing, setTyping] = useState(false)
  const [input, setInput] = useState('')
  const [handoff, setHandoff] = useState<'off' | 'form' | 'sending' | 'sent'>('off')
  const [failure, setFailure] = useState('')
  const [nudge, setNudge] = useState(false)
  const reduce = useReducedMotion()
  const scroller = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const panelRef = useRef<HTMLElement>(null)
  const launcherRef = useRef<HTMLButtonElement>(null)
  const askTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { pathname } = useLocation()

  useEffect(() => {
    const ref = askTimer
    return () => clearTimeout(ref.current)
  }, [])

  // A one-time hint bubble a few seconds after the first page view.
  useEffect(() => {
    let seen = false
    try {
      seen = sessionStorage.getItem('askq-nudge') === '1'
    } catch {
      /* storage blocked */
    }
    if (seen) return
    const t = setTimeout(() => setNudge(true), 6000)
    return () => clearTimeout(t)
  }, [])
  const dismissNudge = () => {
    setNudge(false)
    try {
      sessionStorage.setItem('askq-nudge', '1')
    } catch {
      /* storage blocked */
    }
  }

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: reduce ? 'auto' : 'smooth' })
  }, [msgs, typing, handoff, reduce])

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    const launcher = launcherRef.current
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const focusables = [...panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')]
      if (!focusables.length) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    const t = setTimeout(() => inputRef.current?.focus(), 250)
    return () => {
      window.removeEventListener('keydown', onKey)
      clearTimeout(t)
      ;(prev ?? launcher)?.focus()
    }
  }, [open])

  function ask(text: string) {
    const q = text.trim()
    if (!q || typing) return
    setMsgs((m) => [...m, { id: nextId++, from: 'me', text: q }])
    setInput('')
    setTyping(true)
    const a = answer(q)
    clearTimeout(askTimer.current)
    askTimer.current = setTimeout(() => {
      setTyping(false)
      setMsgs((m) => [...m, { id: nextId++, from: 'q', text: a.text, a }])
      if (a.handoff) setHandoff((h) => (h !== 'sent' ? 'form' : h))
    }, reduce ? 0 : 550 + Math.min(a.text.length * 4, 700))
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    ask(input)
  }

  const [dialIso, setDialIso] = useState('CA')
  const [phone, setPhone] = useState('')
  const [phoneErr, setPhoneErr] = useState('')
  async function sendHandoff(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) || '').trim()
    if (!v('name') || emailError(v('email')) || (phone && phoneError(phone, dialIso))) {
      setFailure(!v('name') ? 'Enter your name.' : emailError(v('email')) || phoneError(phone, dialIso))
      return
    }
    setFailure('')
    setHandoff('sending')
    const transcript = msgs
      .filter((m) => m.from === 'me' && m.text !== HANDOFF)
      .map((m) => `- ${m.text}`)
      .join('\n')
    try {
      await submitEnquiry({
        name: v('name'),
        email: v('email'),
        phone: phone ? fullPhone(phone, dialIso) : '',
        country: 'Canada',
        program: 'Ask Q: talk to an advisor',
        message: `${v('note') || 'Requested an advisor from the Ask Q assistant.'}${transcript ? `\n\nQuestions asked in Ask Q:\n${transcript}` : ''}\nPage: ${pathname}`,
        marketing: false,
      })
      track('generate_lead', { form: 'ask_q_handoff' })
      setHandoff('sent')
      setMsgs((m) => [...m, { id: nextId++, from: 'q', text: `Thanks, ${v('name').split(' ')[0]}. An advisor has your message and will reply within one business day (Pacific Time).` }])
    } catch (err) {
      setFailure(err instanceof SubmitError ? err.message : 'Something went wrong. Please try again.')
      setHandoff('form')
    }
  }

  const started = msgs.length > 0

  return (
    <>
      {/* Launcher */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
        <AnimatePresence>
          {nudge && !open && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.35, ease }}
              className="soft-shadow relative max-w-[16rem] rounded-2xl border border-line bg-surface p-4 pr-9 text-[15px] leading-snug"
            >
              <button onClick={dismissNudge} aria-label="Dismiss" className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full text-muted hover:bg-accent-soft">
                <X size={14} weight="bold" />
              </button>
              <p className="font-semibold">Hi, I’m Q.</p>
              <p className="mt-1 text-ink-2">Looking for a course or a career track? Ask me anything.</p>
            </motion.div>
          )}
        </AnimatePresence>
        <motion.button
          ref={launcherRef}
          onClick={() => {
            setOpen((o) => !o)
            dismissNudge()
          }}
          aria-expanded={open}
          aria-controls="askq-panel"
          aria-label={open ? 'Close Ask Q' : 'Open Ask Q, the Q Academy assistant'}
          whileHover={reduce ? undefined : { y: -2 }}
          whileTap={{ scale: 0.97 }}
          className="group relative flex h-14 items-center gap-2.5 rounded-full bg-[#0c2340] pl-2 pr-5 text-white shadow-[0_12px_32px_-8px_rgba(12,35,64,.55)] ring-1 ring-white/10"
        >
          {!open && !reduce && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-[#1176BC]/30 [animation-duration:2.6s]" aria-hidden />}
          <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-[#1a8fe0] to-[#1176BC] text-lg font-semibold">
            {open ? <X size={18} weight="bold" /> : 'Q'}
          </span>
          <span className="text-[15px] font-semibold">{open ? 'Close' : 'Ask Q'}</span>
        </motion.button>
      </div>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.section
            ref={panelRef}
            id="askq-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Ask Q, the Q Academy assistant"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease }}
            className="fixed inset-x-2 bottom-[5.5rem] top-36 z-40 flex origin-bottom-right flex-col overflow-hidden rounded-3xl border border-line bg-bg shadow-[0_30px_80px_-20px_rgba(6,18,31,.45)] sm:inset-x-auto sm:bottom-24 sm:right-6 sm:top-auto sm:h-[min(640px,calc(100dvh-8rem))] sm:w-[400px]"
          >
            {/* Header */}
            <header className="relative isolate overflow-hidden bg-[#0c2340] px-5 pb-5 pt-4 text-white">
              <div className="absolute -right-16 -top-20 -z-10 size-56 rounded-full bg-[#1176BC]/50 blur-3xl" aria-hidden />
              <div className="absolute -bottom-24 left-6 -z-10 size-40 rounded-full bg-[#c9a45c]/25 blur-3xl" aria-hidden />
              <div className="flex items-center gap-3">
                <QMark size={40} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-lg font-semibold leading-tight">
                    Ask Q <Sparkle size={14} weight="fill" className="text-[#c9a45c]" />
                  </p>
                  <p className="flex items-center gap-1.5 text-sm text-white/70">
                    <span className="size-2 rounded-full bg-[#3ddc97]" aria-hidden /> Instant answers, real advisors
                  </p>
                </div>
                <button onClick={() => setOpen(false)} aria-label="Close" className="flex size-10 items-center justify-center rounded-full hover:bg-white/10">
                  <X size={18} weight="bold" />
                </button>
              </div>
            </header>

            {/* Messages */}
            <div ref={scroller} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5" aria-live="polite">
              <Bubble from="q">
                <p>Hi, I’m Q. I can help you find a course, compare career tracks, or connect you with an advisor. What would you like to know?</p>
              </Bubble>
              {!started && (
                <motion.div
                  initial={reduce ? false : 'hidden'}
                  animate="show"
                  variants={{ show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }}
                  className="flex flex-col items-start gap-2 pl-10"
                >
                  {STARTERS.map((s) => (
                    <motion.button
                      key={s}
                      variants={{ hidden: { opacity: 0, x: -6 }, show: { opacity: 1, x: 0 } }}
                      onClick={() => ask(s)}
                      className="group flex min-h-10 items-center gap-2 rounded-full border border-accent/30 bg-accent-soft px-4 text-left text-[14px] font-medium text-accent-text hover:border-accent hover:bg-accent hover:text-on-accent"
                    >
                      {s === STARTERS[0] && <SealCheck size={15} weight="fill" />}
                      {s}
                      <ArrowRight size={13} weight="bold" className="opacity-0 transition-opacity group-hover:opacity-100" />
                    </motion.button>
                  ))}
                </motion.div>
              )}

              {msgs.map((m) => (
                <motion.div key={m.id} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }}>
                  <Bubble from={m.from}>
                    <p>{m.text}</p>
                    {m.a?.courses?.length ? (
                      <ul className="mt-3 space-y-2">
                        {m.a.courses.map((c) => (
                          <li key={c.slug}>
                            <Link
                              to={coursePath(c)}
                              onClick={() => window.innerWidth < 640 && setOpen(false)}
                              className="group block rounded-xl border border-line bg-bg p-3 hover:border-accent"
                            >
                              <span className="flex items-start justify-between gap-2">
                                <span className="font-semibold leading-snug text-ink group-hover:text-accent-text">{c.name}</span>
                                <ArrowRight size={14} weight="bold" className="mt-1 shrink-0 text-muted group-hover:text-accent-text" />
                              </span>
                              <span className="mt-1 block text-[13px] text-muted">
                                {[ciroLabelFor(c.name)?.badge, hoursLabel(c.hours), c.delivery, cad(c.price)].filter(Boolean).join(' · ')}
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {m.a?.links?.length ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {m.a.links.map((l) => (
                          <Link
                            key={l.to + l.label}
                            to={l.to}
                            onClick={() => window.innerWidth < 640 && setOpen(false)}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-accent px-3.5 text-[13px] font-semibold text-on-accent hover:bg-accent-hover"
                          >
                            {l.label} <ArrowRight size={12} weight="bold" />
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </Bubble>
                  {m.a?.followUps?.length && m === msgs[msgs.length - 1] && !typing ? (
                    <div className="mt-2 flex flex-wrap gap-2 pl-10">
                      {m.a.followUps.map((f) => (
                        <button key={f} onClick={() => ask(f)} className="min-h-9 rounded-full border border-line bg-surface px-3.5 text-[13px] font-medium text-ink-2 hover:border-accent hover:text-accent-text">
                          {f}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </motion.div>
              ))}

              {typing && (
                <Bubble from="q">
                  <span role="status" className="flex h-5 items-center gap-1" aria-label="Q is typing">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        className="size-1.5 rounded-full bg-muted"
                        animate={reduce ? undefined : { y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                      />
                    ))}
                  </span>
                </Bubble>
              )}

              {(handoff === 'form' || handoff === 'sending') && (
                <motion.form
                  onSubmit={sendHandoff}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="ml-10 space-y-2.5 rounded-2xl border border-line bg-surface p-4"
                  noValidate
                >
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <Headset size={16} className="text-accent-text" /> Connect with an advisor
                  </p>
                  {[
                    ['name', 'Your name', 'name', 'text'],
                    ['email', 'Email', 'email', 'email'],
                  ].map(([n, l, ac, t]) => {
                    const hasErr = (n === 'name' && failure === 'Enter your name.') || (n === 'email' && !!failure && failure !== 'Enter your name.' && !phoneErr)
                    return (
                      <label key={n} className="block">
                        <span className="sr-only">{l}</span>
                        <input
                          name={n}
                          type={t}
                          autoComplete={ac}
                          placeholder={l}
                          aria-invalid={hasErr}
                          aria-describedby={hasErr ? 'askq-handoff-err' : undefined}
                          className="block min-h-10 w-full rounded-lg border border-line bg-bg px-3 text-[14px] placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                        />
                      </label>
                    )
                  })}
                  <PhoneField compact id="askq-phone" label="Mobile number (optional)" iso={dialIso} onIso={setDialIso} value={phone} onValue={setPhone} onBlur={() => setPhoneErr(phone ? phoneError(phone, dialIso) : '')} error={phoneErr} />
                  <label className="block">
                    <span className="sr-only">Anything to add</span>
                    <textarea name="note" rows={2} placeholder="Anything to add? (optional)" className="block w-full rounded-lg border border-line bg-bg px-3 py-2 text-[14px] placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25" />
                  </label>
                  {failure && <p id="askq-handoff-err" role="alert" className="text-[13px] text-[#b42318] dark:text-[#ff8f86]">{failure}</p>}
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button type="button" onClick={() => setHandoff('off')} className="text-[13px] font-medium text-muted hover:text-ink">
                      Not now
                    </button>
                    <button type="submit" disabled={handoff === 'sending'} className="inline-flex min-h-10 items-center rounded-full bg-accent px-4 text-[14px] font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-70">
                      {handoff === 'sending' ? 'Sending…' : 'Send to an advisor'}
                    </button>
                  </div>
                  <p className="text-[12px] leading-relaxed text-muted">
                    We use your details only to reply. See our <Link to="/privacy-policy" className="underline underline-offset-2">privacy policy</Link>.
                  </p>
                </motion.form>
              )}
              {handoff === 'sent' && (
                <p className="ml-10 flex items-center gap-2 text-[13px] font-medium text-accent-text">
                  <CheckCircle size={16} weight="fill" /> Sent to the Q Academy team
                </p>
              )}
            </div>

            {/* Composer */}
            <div className="border-t border-line bg-surface px-3 pb-3 pt-2.5">
              {handoff === 'off' && (
                <button onClick={() => ask(HANDOFF)} className="mb-2 flex items-center gap-1.5 px-1 text-[13px] font-medium text-accent-text hover:underline">
                  <Headset size={14} /> Prefer a person? Talk to an advisor
                </button>
              )}
              <form onSubmit={onSubmit} className="flex items-center gap-2 rounded-full border border-line bg-bg py-1 pl-4 pr-1 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/20">
                <label htmlFor="askq-input" className="sr-only">Ask Q a question</label>
                <input
                  id="askq-input"
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about courses, tracks, prices…"
                  autoComplete="off"
                  className="min-h-10 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted"
                />
                <button type="submit" disabled={!input.trim() || typing} aria-label="Send" className="flex size-10 items-center justify-center rounded-full bg-accent text-on-accent transition-opacity disabled:opacity-40">
                  <ArrowUp size={18} weight="bold" />
                </button>
              </form>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}

function Bubble({ from, children }: { from: 'q' | 'me'; children: ReactNode }) {
  if (from === 'me') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-[15px] leading-relaxed text-on-accent">{children}</div>
      </div>
    )
  }
  return (
    <div className="flex items-end gap-2">
      <QMark size={32} />
      <div className="max-w-[85%] rounded-2xl rounded-bl-md border border-line bg-surface px-4 py-3 text-[15px] leading-relaxed text-ink">{children}</div>
    </div>
  )
}
