// Intakes, length in weeks and class times (change list item 20, Appendix E).
// Group live courses on the four career tracks start on the first Monday of each month.
// Before adding dates, confirm weekend instructor availability with Nalin.
export const INTAKE_DATES = ['2027-01-04', '2027-02-01', '2027-03-01', '2027-04-05']
export const LIVE_HOURS_PER_WEEK = 4
export const SCHEDULE = 'Recorded lessons Monday to Friday, plus live classes on Saturdays, 9:00 a.m. to 12:00 p.m. PT. Evening option: Tuesday and Thursday, 6:00 to 8:00 p.m. PT.'
export const ONE_ON_ONE = 'One-on-one and corporate classes start within 5 business days, on a schedule agreed when you enrol.'

const fmt = new Intl.DateTimeFormat('en-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** The next listed intake on or after today, as text, or null when the list has run out. */
export function nextIntake(today = new Date()) {
  const day = today.toISOString().slice(0, 10)
  const next = INTAKE_DATES.find((d) => d >= day)
  return next ? fmt.format(new Date(`${next}T00:00:00Z`)) : null
}

/** Live hours divided by weekly live hours, rounded up. */
export const weeksFor = (hours: number | null) => (hours && hours > 0 ? Math.ceil(hours / LIVE_HOURS_PER_WEEK) : null)
