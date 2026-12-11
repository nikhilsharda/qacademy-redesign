// Industry exams a course prepares for. Worded only as "prepares for": the exam is booked with, and the
// credential issued by, the vendor, and the fee is not included in our price.
// DP-700 (Fabric Data Engineer) is NOT mapped yet: the Azure data engineering course was built for the
// retired DP-203 exam. Add it here once the course has been mapped to DP-700 or rebuilt.
const MOS = 'Microsoft Office Specialist: Excel Associate'
export const EXAMS: Record<string, string> = {
  'data-analysis-with-ms-excel': MOS,
  'microsoft-excel-2021-level-one': MOS,
  'microsoft-excel-2021-level-two': MOS,
  'microsoft-excel-2021-level-three': MOS,
  'microsoft-excel-level-three-with-drills': MOS,
  'microsoft-excel-level-4': MOS,
  'microsoft-excel-level-5': MOS,
  'power-bi': 'Microsoft Power BI Data Analyst (PL-300)',
  'azure-fundamentals-az-900': 'Microsoft Azure Fundamentals (AZ-900)',
  'aws-cloud-practitioner': 'AWS Certified Cloud Practitioner (CLF-C02)',
  'aws-solutions-architect': 'AWS Certified Solutions Architect, Associate (SAA-C03)',
  'aws-data-engineer': 'AWS Certified Data Engineer, Associate (DEA-C01)',
  // CompTIA Security+ Bootcamp: map again once the course is rebuilt (Appendix D); it is 6 hours today.
  'introduction-to-cyber-security-comptia-splus-and-ceh': 'CompTIA Security+ and EC-Council Certified Ethical Hacker (CEH)',
  'ceh-exam-preparation': 'EC-Council Certified Ethical Hacker (CEH)',
  'cissp-exam-preparation': '(ISC)² CISSP',
  'ccsp-exam-preparation': '(ISC)² CCSP',
  'information-systems-security-and-cloud-security-professional': '(ISC)² CISSP and CCSP',
}

// Who the learner books the exam with, who issues the certification, and the booking page (Appendix D).
const VENDORS: { re: RegExp; book: string; issuer: string; url: string }[] = [
  { re: /Office Specialist/, book: 'Certiport', issuer: 'Microsoft', url: 'https://certiport.pearsonvue.com/Certifications/Microsoft/MOS/Overview' },
  { re: /^Microsoft (?!Office)/, book: 'Microsoft', issuer: 'Microsoft', url: 'https://learn.microsoft.com/en-us/credentials/certifications/' },
  { re: /^AWS/, book: 'AWS', issuer: 'AWS', url: 'https://aws.amazon.com/certification/policies/before-testing/' },
  { re: /CompTIA/, book: 'CompTIA', issuer: 'CompTIA', url: 'https://store.comptia.org/' },
  { re: /ISC/, book: 'ISC2', issuer: 'ISC2', url: 'https://www.isc2.org/Register-for-Exam' },
  { re: /EC-Council/, book: 'EC-Council', issuer: 'EC-Council', url: 'https://cert.eccouncil.org/' },
]
const vendorsOf = (exam: string) => VENDORS.filter((v) => v.re.test(exam))
const and = (xs: string[]) => [...new Set(xs)].join(' and ')

const several = (exam: string) => / and /.test(exam)
/** The short exam name: the code in brackets when there is one ("PL-300"), otherwise the full name. */
export const examCode = (exam: string) => (several(exam) ? exam : exam.match(/\(([A-Z0-9-]+)\)$/)?.[1] ?? exam)
export const examBookWith = (exam: string) => and(vendorsOf(exam).map((v) => v.book)) || 'the exam provider'
export const examFeeLink = (exam: string) => vendorsOf(exam)[0]?.url ?? null

/* Approved exam wording (Tejal via Nalin, 11 Dec 2026). Use these sentences unchanged wherever exam-prep
   courses are described: course pages, track pages, FAQs, ads and course materials (docs/exam-wording.md). */
export const examPrepares = (exam: string) => `This course prepares for the ${examCode(exam)} ${several(exam) ? 'exams' : 'exam'}.`
export const examFeeSeparate = (exam: string) => (several(exam) ? 'The exam fees are not part of the course fee.' : 'The exam fee is not part of the course fee.')
export const examFeeText = (exam: string) => `Not included. Book and pay for ${examCode(exam)} directly with ${examBookWith(exam)}.`
export const examCertSeparate = (exam: string) => {
  const issuers = and(vendorsOf(exam).map((v) => v.issuer)) || 'the exam provider'
  return `The Q Academy certificate of completion is separate from ${several(exam) ? `the ${issuers} certifications` : `${issuers}'s certification`}.`
}
/** The full statement: prepares for, fee not included, certificate separate. */
export const examStatement = (exam: string) =>
  `${examPrepares(exam)} ${examFeeSeparate(exam)} Book and pay for ${examCode(exam)} directly with ${examBookWith(exam)}. ${examCertSeparate(exam)}`
