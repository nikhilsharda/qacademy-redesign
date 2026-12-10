import { CaretDown } from '@phosphor-icons/react'
import { COUNTRIES, countryByIso } from '../data/countries'
import { digits } from '../lib/validate'

/** Country-code selector plus a digits-only number. Pasted numbers lose spaces, brackets and the country code. */
export default function PhoneField({
  id,
  label = 'Mobile number',
  iso,
  onIso,
  value,
  onValue,
  onBlur,
  error,
  compact = false,
}: {
  id: string
  label?: string
  iso: string
  onIso: (iso: string) => void
  value: string
  onValue: (v: string) => void
  onBlur?: () => void
  error?: string
  compact?: boolean
}) {
  const dial = countryByIso(iso)?.dial ?? ''
  const size = compact ? 'min-h-10 px-3 text-[14px]' : 'px-3.5 py-3 text-[15px]'
  function change(raw: string) {
    let n = digits(raw)
    if (/^\s*(\+|00)/.test(raw)) {
      n = n.replace(/^00/, '')
      if (n.startsWith(dial)) n = n.slice(dial.length)
    } else if (dial === '1' && n.length === 11 && n[0] === '1') n = n.slice(1)
    onValue(n.slice(0, 15 - dial.length))
  }
  return (
    <div>
      <label htmlFor={id} className={compact ? 'sr-only' : 'text-sm font-medium text-ink'}>{label}</label>
      <div
        className={`${compact ? '' : 'mt-2'} flex overflow-hidden rounded-[10px] border bg-bg focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/25 ${error ? 'border-[#b42318]' : 'border-line'}`}
      >
        <div className={`relative flex shrink-0 items-center gap-1 border-r border-line bg-surface-2 focus-within:bg-accent-soft ${size}`}>
          <span aria-hidden className="tabular-nums">{iso} +{dial}</span>
          <CaretDown size={12} weight="bold" aria-hidden />
          <select id={`${id}-code`} aria-label="Country code" autoComplete="off" value={iso} onChange={(e) => onIso(e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0">
            {COUNTRIES.map((c) => (
              <option key={c.iso} value={c.iso}>{c.name} (+{c.dial})</option>
            ))}
          </select>
        </div>
        <input
          id={id}
          name="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder={compact ? label : undefined}
          value={value}
          onChange={(e) => change(e.target.value)}
          onBlur={onBlur}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`min-w-0 flex-1 bg-transparent tabular-nums text-ink outline-none placeholder:text-muted ${size}`}
        />
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-[#b42318] dark:text-[#ff8f86]">{error}</p>}
    </div>
  )
}
