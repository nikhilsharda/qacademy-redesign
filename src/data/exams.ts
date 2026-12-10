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

// Link to each vendor's own exam or price page instead of printing a fee (Appendix D).
const FEE_LINKS: [RegExp, string][] = [
  [/Office Specialist/, 'https://certiport.pearsonvue.com/Certifications/Microsoft/MOS/Overview'],
  [/^Microsoft/, 'https://learn.microsoft.com/en-us/credentials/certifications/'],
  [/^AWS/, 'https://aws.amazon.com/certification/policies/before-testing/'],
  [/^CompTIA/, 'https://store.comptia.org/'],
  [/ISC/, 'https://www.isc2.org/Register-for-Exam'],
  [/EC-Council/, 'https://cert.eccouncil.org/'],
]
export const examFeeLink = (exam: string) => FEE_LINKS.find(([re]) => re.test(exam))?.[1] ?? null
