import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle, WarningCircle } from '@phosphor-icons/react'
import { useCatalog } from '../lib/catalog'
import { COUNTRIES, countryByIso } from '../data/countries'
import { CONTACT } from '../data/site'
import { emailError, fullPhone, phoneError, useFieldErrors } from '../lib/validate'
import PhoneField from './PhoneField'
import { track } from '../lib/analytics'
import { BUSINESS_PROGRAMS, SubmitError, submitBusinessEnquiry, submitEnquiry } from '../lib/lms'

type Key = 'name' | 'email' | 'phone' | 'country' | 'program' | 'organization'
type Errors = Partial<Record<Key, string>>

const field = 'mt-2 block w-full rounded-[10px] border border-line bg-bg px-3.5 py-3 text-[15px] text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25'
const label = 'text-sm font-medium text-ink'
const SUPPORT_EMAIL = CONTACT.general.email

/**
 * Enquiry form. Course and general enquiries go to the LMS "Get in Touch" endpoint; employer,
 * CIRO branch and partner leads go to the corporate endpoint (src/lib/lms.ts).
 */
export default function EnquiryForm({
  defaultProgram = '',
  course = '',
  defaultMessage = '',
  submitLabel = 'Send enquiry',
}: { defaultProgram?: string; course?: string; defaultMessage?: string; submitLabel?: string }) {
  const { errors, setErrors, onType, onLeave } = useFieldErrors<Key>()
  const [country, setCountry] = useState('CA')
  const [dialIso, setDialIso] = useState('CA')
  const [phone, setPhone] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [failure, setFailure] = useState('')
  const [program, setProgram] = useState(defaultProgram)
  const [prevDefaultProgram, setPrevDefaultProgram] = useState(defaultProgram)
  if (prevDefaultProgram !== defaultProgram) {
    setPrevDefaultProgram(defaultProgram)
    setProgram(defaultProgram)
  }
  const initialMsg = course ? `I'm interested in: ${course}` : defaultMessage
  const [message, setMessage] = useState(initialMsg)
  const [prevInitialMsg, setPrevInitialMsg] = useState(initialMsg)
  if (prevInitialMsg !== initialMsg) {
    setPrevInitialMsg(initialMsg)
    setMessage(initialMsg)
  }
  const { CATALOG } = useCatalog()
  const groups: [string, string[]][] = [
    ['Finance and CIRO', ['Finance and CIRO courses', 'CIRO training for a firm or branch']],
    ['Courses by subject', CATALOG.map((c) => c.category)],
    ['Organizations', ['Corporate or government training', 'Partnership', 'Affiliate program']],
    ['Other', ['Teaching at Q Academy', 'Something else']],
  ]
  const known = groups.some(([, opts]) => opts.includes(program))
  const business = BUSINESS_PROGRAMS.has(program)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const v = (k: string) => String(f.get(k) || '').trim()
    // Hidden field: real people never fill it in, simple bots do.
    if (v('website')) {
      setStatus('sent')
      return
    }
    const next: Errors = {}
    if (!v('name')) next.name = 'Enter your name.'
    if (emailError(v('email'))) next.email = emailError(v('email'))
    if (phoneError(phone, dialIso)) next.phone = phoneError(phone, dialIso)
    if (!country) next.country = 'Choose your country.'
    if (!v('program')) next.program = 'Choose a program.'
    if (business && !v('organization')) next.organization = 'Enter your organization’s name.'
    setErrors(next)
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus()
      return
    }
    setStatus('sending')
    const base = { name: v('name'), email: v('email'), phone: fullPhone(phone, dialIso), country: countryByIso(country)?.name ?? country, program: v('program'), message: v('message'), marketing: f.get('marketing') === 'on' }
    try {
      if (business) await submitBusinessEnquiry({ ...base, organization: v('organization'), city: v('city') })
      else await submitEnquiry(base)
      track('generate_lead', { form: business ? 'business_enquiry' : 'enquiry', program: base.program })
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
        <h3 className="text-xl font-semibold">Thanks. We have your message.</h3>
        <p className="max-w-[48ch] leading-relaxed text-ink-2">An advisor will reply within one business day (Pacific Time).</p>
      </div>
    )
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <p id={`enq-${k}-error`} role="alert" className="mt-1.5 text-sm text-[#b42318] dark:text-[#ff8f86]">
        {errors[k]}
      </p>
    ) : null
  const aria = (k: keyof Errors) => ({ 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `enq-${k}-error` : undefined })

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-5 rounded-2xl border border-line bg-surface p-6 sm:grid-cols-2 sm:p-8">
      <div>
        <label htmlFor="name" className={label}>Full name</label>
        <input id="name" name="name" autoComplete="name" className={field} {...aria('name')} />
        {err('name')}
      </div>
      <div>
        <label htmlFor="email" className={label}>Email</label>
        <input id="email" name="email" type="email" autoComplete="email" className={field} {...aria('email')} onChange={(e) => onType('email', e.target.value, () => emailError(e.target.value))} onBlur={(e) => onLeave('email', e.target.value, () => emailError(e.target.value))} />
        {err('email')}
      </div>
      <PhoneField
        id="phone"
        iso={dialIso}
        onIso={(iso) => {
          setDialIso(iso)
          if (phone) onLeave('phone', phone, () => phoneError(phone, iso))
        }}
        value={phone}
        onValue={(p) => {
          setPhone(p)
          onType('phone', p, () => phoneError(p, dialIso))
        }}
        onBlur={() => onLeave('phone', phone, () => phoneError(phone, dialIso))}
        error={errors.phone}
      />
      <div>
        <label htmlFor="country" className={label}>Country</label>
        <select
          id="country"
          name="country"
          autoComplete="country"
          value={country}
          onChange={(e) => {
            setCountry(e.target.value)
            if (!phone) setDialIso(e.target.value)
          }}
          className={field}
          {...aria('country')}
        >
          {COUNTRIES.map((c) => (
            <option key={c.iso} value={c.iso}>{c.name}</option>
          ))}
        </select>
        {err('country')}
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="program" className={label}>What is this about?</label>
        <select id="program" name="program" value={program} onChange={(e) => setProgram(e.target.value)} className={field} {...aria('program')}>
          <option value="" disabled>Choose a program or topic</option>
          {program && !known && <option>{program}</option>}
          {groups.map(([label, opts]) => (
            <optgroup key={label} label={label}>
              {opts.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </optgroup>
          ))}
        </select>
        {err('program')}
      </div>
      {business && (
        <>
          <div>
            <label htmlFor="organization" className={label}>Organization</label>
            <input id="organization" name="organization" autoComplete="organization" className={field} {...aria('organization')} />
            {err('organization')}
          </div>
          <div>
            <label htmlFor="city" className={label}>City <span className="font-normal text-muted">(optional)</span></label>
            <input id="city" name="city" autoComplete="address-level2" className={field} />
          </div>
        </>
      )}
      <div className="sm:col-span-2">
        <label htmlFor="message" className={label}>
          {business ? 'Team size, roles and timeline' : 'What would you like to learn?'} <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea id="message" name="message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className={field} />
      </div>
      <div className="hidden" aria-hidden>
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="space-y-3 sm:col-span-2">
        <label htmlFor="marketing" className="flex items-start gap-3 text-sm leading-relaxed text-ink-2">
          <input id="marketing" name="marketing" type="checkbox" className="mt-1 size-4 shrink-0 accent-[var(--accent)]" />
          Send me occasional emails about new courses and events. You can unsubscribe at any time.
        </label>
        <p className="text-sm leading-relaxed text-muted">
          We use your details only to respond to this enquiry. See our <Link to="/privacy-policy" className="text-accent-text underline underline-offset-4">privacy policy</Link>.
        </p>
      </div>
      {status === 'failed' && (
        <div role="alert" className="flex gap-3 rounded-[10px] border border-[#b42318]/30 bg-[#b42318]/5 p-4 text-sm leading-relaxed sm:col-span-2">
          <WarningCircle size={20} className="mt-0.5 shrink-0 text-[#b42318] dark:text-[#ff8f86]" />
          <span>
            {failure} You can also email us at <span className="select-all font-medium">{SUPPORT_EMAIL}</span>.
          </span>
        </div>
      )}
      <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">We reply within one business day.</p>
        <button
          type="submit"
          disabled={status === 'sending'}
          className="inline-flex min-h-11 items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-on-accent transition-colors hover:bg-accent-hover active:scale-[0.98] disabled:opacity-70"
        >
          {status === 'sending' ? 'Sending…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
