// Industry exams a course prepares for. Worded only as "prepares for": the exam is booked with, and the
// credential issued by, the vendor, and the fee is not included in our price.
// DP-700 (Fabric Data Engineer) is NOT mapped yet: the Azure data engineering course was built for the
// retired DP-203 exam. Add it here once the course has been mapped to DP-700 or rebuilt.
const MOS = 'Microsoft Office Specialist: Excel'
export const EXAMS: Record<string, string> = {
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
  'cyber-security-comptia-securityplus-bootcamp': 'CompTIA Security+ (SY0-701)',
  'introduction-to-cyber-security-comptia-splus-and-ceh': 'CompTIA Security+ and EC-Council Certified Ethical Hacker (CEH)',
  'certified-ethical-hacker': 'EC-Council Certified Ethical Hacker (CEH)',
  'certified-information-systems-security-professional': '(ISC)² CISSP',
  'certified-cloud-security-professional': '(ISC)² CCSP',
  'information-systems-security-and-cloud-security-professional': '(ISC)² CISSP and CCSP',
}
