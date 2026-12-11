// Intakes, length in weeks and class times (change list item 20, Appendix E).
// Group live courses on the four career tracks start on the first Monday of each month.
// Before adding dates, confirm weekend instructor availability with Nalin.
export const INTAKE_DATES = ['2027-01-04', '2027-02-01', '2027-03-01', '2027-04-05']
// Live hours are stated per group as they actually run (Tejal via Nalin, 11 Dec 2026). Do not quote a single
// weekly figure or a length in weeks for group courses: the two groups run at different hours a week.
export const SCHEDULE = 'Choose a group. Saturday group: Saturdays, 9:00 a.m. to 12:00 p.m. PT, 3 live hours a week. Evening group: Tuesday and Thursday, 6:00 to 8:00 p.m. PT, 4 live hours a week. Recorded lessons run Monday to Friday alongside the live classes.'
export const SCHEDULE_SHORT = 'Sat 9 a.m. to 12 p.m. (3 h a week) or Tue and Thu 6 to 8 p.m. (4 h a week), PT'
export const ONE_ON_ONE = 'One-on-one and corporate classes start within 5 business days, on a schedule agreed when you enrol.'

const fmt = new Intl.DateTimeFormat('en-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

/** The next listed intake on or after today, as text, or null when the list has run out. */
export function nextIntake(today = new Date()) {
  const day = today.toISOString().slice(0, 10)
  const next = INTAKE_DATES.find((d) => d >= day)
  return next ? fmt.format(new Date(`${next}T00:00:00Z`)) : null
}

const fmtDay = new Intl.DateTimeFormat('en-CA', { day: 'numeric', month: 'long', timeZone: 'UTC' })

/** Every listed intake on or after today as one phrase: "January 4, February 1 and March 1, 2027". */
export function upcomingIntakes(today = new Date()) {
  const dates = INTAKE_DATES.filter((d) => d >= today.toISOString().slice(0, 10))
  const years = [...new Set(dates.map((d) => d.slice(0, 4)))]
  const day = (d: string) => fmtDay.format(new Date(`${d}T00:00:00Z`)) + (years.length > 1 ? `, ${d.slice(0, 4)}` : '')
  const parts = dates.map(day)
  const text = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}` : (parts[0] ?? '')
  return text && years.length === 1 ? `${text}, ${years[0]}` : text
}
