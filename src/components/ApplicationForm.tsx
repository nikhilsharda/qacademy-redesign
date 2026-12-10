import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, WarningCircle, FileArrowUp } from '@phosphor-icons/react'
import { track } from '../lib/analytics'
import { RESUME_RULES, SubmitError, submitApplication } from '../lib/lms'

type Errors = Partial<Record<'name' | 'email' | 'phone' | 'resume', string>>
const field = 'mt-2 block w-full rounded-[10px] border border-line bg-bg px-3.5 py-3 text-[15px] text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'
const label = 'text-sm font-medium text-ink'

/** Job application with résumé, sent to the LMS careers form (src/lib/lms.ts). */
export default function ApplicationForm({ role, submitLabel = 'Send application' }: { role: string; submitLabel?: string }) {
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [failure, setFailure] = useState('')
  const [fileName, setFileName] = useState('')

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const v = (k: string) => String(f.get(k) || '').trim()
    if (v('website')) return setStatus('sent')
    const resume = f.get('resume') as File | null
    const next: Errors = {}
    if (!v('name')) next.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) next.email = 'Enter an email address like name@example.com.'
    if (!v('phone')) next.phone = 'Enter a phone number.'
    const ext = resume?.name.split('.').pop()?.toLowerCase() ?? ''
    if (!resume || !resume.size) next.resume = 'Attach your résumé.'
    else if (!RESUME_RULES.types.includes(ext)) next.resume = 'Attach a PDF or Word document (.pdf, .doc or .docx).'
    else if (resume.size > RESUME_RULES.maxBytes) next.resume = 'Your file is larger than 5 MB. Attach a smaller version.'
    setErrors(next)
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus()
      return
    }
    setStatus('sending')
    try {
      await submitApplication({ role, name: v('name'), email: v('email'), phone: `${v('code')} ${v('phone')}`, resume: resume! })
      track('job_application', { role })
      setStatus('sent')
    } catch (err) {
      setFailure(err instanceof SubmitError ? err.message : 'Something went wrong. Please try again.')
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div role="status" className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-8">
        <CheckCircle size={36} weight="fill" className="text-accent" />
        <h3 className="text-xl font-semibold">Thanks. Your application is in.</h3>
        <p className="max-w-[48ch] leading-relaxed text-ink-2">Every applicant hears back within 10 working days.</p>
      </div>
    )
  }

  const err = (k: keyof Errors) => (errors[k] ? <p id={`app-${k}-error`} className="mt-1.5 text-sm text-[#b42318] dark:text-[#ff8f86]">{errors[k]}</p> : null)
  const aria = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `app-${k}-error` : undefined })

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-5 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-2 sm:p-8">
      <div className="sm:col-span-2">
        <label htmlFor="app-name" className={label}>Full name</label>
        <input id="app-name" name="name" autoComplete="name" className={field} {...aria('name')} />
        {err('name')}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="app-email" className={label}>Email</label>
        <input id="app-email" name="email" type="email" autoComplete="email" className={field} {...aria('email')} />
        {err('email')}
      </div>
      <div className="grid grid-cols-[6.5rem_1fr] gap-3 sm:col-span-2">
        <div>
          <label htmlFor="app-code" className={label}>Code</label>
          <select id="app-code" name="code" defaultValue="+1" className={field}>
            {['+1', '+44', '+91', '+971'].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="app-phone" className={label}>Phone</label>
          <input id="app-phone" name="phone" type="tel" autoComplete="tel-national" className={field} {...aria('phone')} />
          {err('phone')}
        </div>
      </div>
      <div className="sm:col-span-2">
        <span className={label}>Résumé</span>
        <label htmlFor="app-resume" className="mt-2 flex cursor-pointer items-center gap-3 rounded-[10px] border border-dashed border-line bg-bg px-4 py-4 hover:border-accent focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
          <FileArrowUp size={24} className="shrink-0 text-accent-text" />
          <span className="min-w-0 text-[15px]">
            <span className="block truncate font-medium">{fileName || 'Choose a file'}</span>
            <span className="text-sm text-muted">PDF or Word, up to 5 MB</span>
          </span>
          <input id="app-resume" name="resume" type="file" accept=".pdf,.doc,.docx" className="sr-only" onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')} {...aria('resume')} />
        </label>
        {err('resume')}
      </div>
      <div className="hidden" aria-hidden>
        <label htmlFor="app-website">Website</label>
        <input id="app-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <p className="text-sm leading-relaxed text-muted sm:col-span-2">
        We use your application only to consider you for roles. See our <Link to="/privacy-policy" className="text-accent-text underline underline-offset-4">privacy policy</Link>. We never ask for payment during hiring.
      </p>
      {status === 'failed' && (
        <div role="alert" className="flex gap-3 rounded-[10px] border border-[#b42318]/30 bg-[#b42318]/5 p-4 text-sm leading-relaxed sm:col-span-2">
          <WarningCircle size={20} className="mt-0.5 shrink-0 text-[#b42318] dark:text-[#ff8f86]" />
          {failure}
        </div>
      )}
      <button type="submit" disabled={status === 'sending'} className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-70 sm:col-span-2 sm:justify-self-end">
        {status === 'sending' ? 'Sending…' : submitLabel}
      </button>
    </form>
  )
}
