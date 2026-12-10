// Q Academy LMS (WordPress) form endpoints, as used by qacademy.ca. See docs/lms-api.md.
// The Canadian site uses the CA host; the API accepts browser requests from this domain.

export const LMS_HOST = 'https://learn.qacademy.tech'
// Student sign-in lives on the LMS (the LMS's own 'Login' link points here). There is no .ca LMS host.
export const STUDENT_LOGIN = `${LMS_HOST}/dashboard-2/`
const api = (path: string) => `${LMS_HOST}/wp-json/${path}`

// qacademy.ca sends this routing address with every enquiry. CONFIRM the inbox before launch.
const LEAD_RECIPIENT = 'renz.pangco@msmunify.com'
// Forminator application form for the Canadian host (8144 is the India form).
const CAREERS_FORM_ID = 10998

export class SubmitError extends Error {}

async function send(url: string, init: RequestInit) {
  let res: Response
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(20000) })
  } catch {
    throw new SubmitError('We could not reach our server. Check your connection and try again.')
  }
  let body: { success?: boolean; status?: number | string; message?: string }
  try {
    body = await res.json()
  } catch {
    throw new SubmitError('Something went wrong on our side. Please try again in a moment.')
  }
  const ok = res.ok && !!body && typeof body === 'object' && body.success !== false && body.status !== 'error'
  if (!ok) throw new SubmitError(body?.message || 'Something went wrong on our side. Please try again in a moment.')
  return body
}

export type Enquiry = { name: string; email: string; phone: string; country: string; program: string; message: string; marketing: boolean }
export type BusinessEnquiry = Enquiry & { organization: string; city: string }

/** General and course enquiries: the "Get in Touch" endpoint. */
export function submitEnquiry(e: Enquiry) {
  const f = new FormData()
  f.append('name', e.name)
  f.append('email', e.email)
  f.append('phone', e.phone)
  f.append('country', e.country)
  f.append('program', e.program)
  f.append('message', `${e.message}${e.message ? '\n\n' : ''}Marketing emails: ${e.marketing ? 'yes' : 'no'}. Source: ${window.location.pathname}`)
  f.append('recipient', LEAD_RECIPIENT)
  return send(api('contactus/v2/users'), { method: 'POST', body: f })
}

/** Employer, CIRO branch and partnership leads: the corporate "Partner with us" endpoint. */
export function submitBusinessEnquiry(e: BusinessEnquiry) {
  return send(api('contact-bussiness/v2/users'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      'name-1': e.name,
      'text-1': e.organization,
      'email-1': e.email,
      'address-1': e.city || e.country,
      'phone-1': e.phone,
      'textarea-1': `[${e.program}] ${e.message}\n\nMarketing emails: ${e.marketing ? 'yes' : 'no'}. Source: ${window.location.pathname}`,
    }),
  })
}

export type Application = { role: string; name: string; email: string; phone: string; resume: File }

export const RESUME_RULES = { types: ['pdf', 'doc', 'docx'], maxBytes: 5 * 1024 * 1024 }

/** Job applications with a résumé (Forminator form on the Canadian host). */
export function submitApplication(a: Application) {
  const f = new FormData()
  const d = new Date()
  f.append('textarea-1', a.role)
  f.append('name-1', a.name)
  f.append('email-1', a.email)
  f.append('phone-1', a.phone)
  f.append('date-1', `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`)
  f.append('upload-1', a.resume, a.resume.name)
  return send(api(`custom-forminator/v1/submit-form/${CAREERS_FORM_ID}`), { method: 'POST', body: f })
}

/** Programs that are business leads and go to the corporate endpoint. */
export const BUSINESS_PROGRAMS = new Set(['Corporate or government training', 'CIRO training for a firm or branch', 'Partnership', 'Affiliate program'])
