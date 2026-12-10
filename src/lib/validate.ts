import { useRef, useState } from 'react'
import { isSupportedCountry, isValidPhoneNumber, parsePhoneNumber, type CountryCode } from 'libphonenumber-js/mobile'
import { countryByIso } from '../data/countries'

export const digits = (s: string) => s.replace(/\D/g, '')

export function emailError(v: string): string {
  const s = v.trim()
  if (!s) return 'Enter your email address.'
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[A-Za-z]{2,}$/.test(s) ? '' : 'Enter an email address like name@example.com.'
}

// Mobile numbers are checked with libphonenumber-js and its mobile metadata, which knows every country's
// numbering plan and accepts only numbers that can be mobiles (landlines fail). The country comes from
// the ISO code in the selector (e.g. 'IN', 'AE', 'CA'), never from the dial code.
// For Canada and the US, mobile and landline numbers share a plan, so any valid number passes.

/** National number only (digits, no country code). Returns '' when valid. */
export function phoneError(v: string, iso: string): string {
  const n = digits(v)
  const dial = countryByIso(iso)?.dial ?? ''
  if (!n) return 'Enter your mobile number.'
  if (!isSupportedCountry(iso as CountryCode)) {
    return n.length >= 6 && n.length + dial.length <= 15 ? '' : `Enter a valid mobile number, without +${dial}.`
  }
  // India: exactly 10 digits starting 6 to 9, with no leading 0 (also enforced by the library).
  if (iso === 'IN' && !/^[6-9]\d{9}$/.test(n)) return 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9.'
  if (isValidPhoneNumber(n, iso as CountryCode)) return ''
  if (dial === '1') return n.length === 10 ? 'Check the number: this is not a valid area code or number.' : 'Enter a 10-digit mobile number, with the area code.'
  return `Enter a valid mobile number for ${countryByIso(iso)?.name ?? 'this country'}, without +${dial}.`
}

/** The number in E.164 form (e.g. +16045550100), the value to store as mobile_number. */
export function fullPhone(v: string, iso: string): string {
  const n = digits(v)
  try {
    if (isSupportedCountry(iso as CountryCode)) return parsePhoneNumber(n, iso as CountryCode).number
  } catch {
    // Fall through to the plain form below.
  }
  return `+${countryByIso(iso)?.dial ?? ''}${n}`
}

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
