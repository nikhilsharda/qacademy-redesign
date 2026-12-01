// Industry exams a course prepares for. Only courses whose title and outline name the exam are mapped here;
// suggested further mappings wait for the content team (docs/feedback-status.md, Tejal round 2, point 17).
// The exam is booked with, and the credential issued by, the vendor. Fees are not included in our price.
export const EXAMS: Record<string, string> = {
  'aws-cloud-practitioner': 'AWS Certified Cloud Practitioner (CLF-C02)',
  'aws-solutions-architect': 'AWS Certified Solutions Architect, Associate (SAA-C03)',
  'aws-data-engineer': 'AWS Certified Data Engineer, Associate (DEA-C01)',
  'azure-fundamentals-az-900': 'Microsoft Azure Fundamentals (AZ-900)',
  'cyber-security-comptia-securityplus-bootcamp': 'CompTIA Security+ (SY0-701)',
  'introduction-to-cyber-security-comptia-splus-and-ceh': 'CompTIA Security+ and EC-Council Certified Ethical Hacker (CEH)',
  'certified-ethical-hacker': 'EC-Council Certified Ethical Hacker (CEH)',
  'certified-information-systems-security-professional': '(ISC)² CISSP',
  'certified-cloud-security-professional': '(ISC)² CCSP',
  'information-systems-security-and-cloud-security-professional': '(ISC)² CISSP and CCSP',
}
