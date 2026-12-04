import { useRef, useState } from 'react'
import { countryByIso } from '../data/countries'

export const digits = (s: string) => s.replace(/\D/g, '')

export function emailError(v: string): string {
  const s = v.trim()
  if (!s) return 'Enter your email address.'
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(s) ? '' : 'Enter an email address like name@example.com.'
}

/** National number only (digits, no country code). +1 and +91 numbers have exactly 10 digits. */
export function phoneError(v: string, iso: string): string {
  const n = digits(v)
  const dial = countryByIso(iso)?.dial ?? ''
  if (!n) return 'Enter your phone number.'
  if (dial === '1') return /^[2-9]\d{2}[2-9]\d{6}$/.test(n) ? '' : n.length === 10 ? 'Check the number: this is not a valid area code or number.' : 'Enter a 10-digit phone number, with the area code.'
  if (dial === '91') return /^[6-9]\d{9}$/.test(n) ? '' : 'Enter a 10-digit mobile number.'
  return n.length >= 6 && n.length + dial.length <= 15 ? '' : `Enter a valid phone number, without +${dial}.`
}

export const fullPhone = (v: string, iso: string) => `+${countryByIso(iso)?.dial ?? ''}${digits(v)}`

/**
 * Field errors that appear while the form is being filled in: shortly after typing stops, on leaving
 * the field, and live while a shown error is being corrected.
 */
export function useFieldErrors<K extends string>() {
  const [errors, setErrors] = useState<Partial<Record<K, string>>>({})
  const timers = useRef<Partial<Record<K, ReturnType<typeof setTimeout>>>>({})
  const set = (k: K, msg: string) => setErrors((e) => ({ ...e, [k]: msg || undefined }))
  return {
    errors,
    setErrors,
    set,
    onType(k: K, v: string, check: () => string) {
      clearTimeout(timers.current[k])
      if (!v.trim()) return set(k, '')
      if (!check()) return set(k, '')
      if (errors[k]) return set(k, check())
      timers.current[k] = setTimeout(() => set(k, check()), 700)
    },
    onLeave(k: K, v: string, check: () => string) {
      clearTimeout(timers.current[k])
      if (v.trim()) set(k, check())
    },
  }
}
