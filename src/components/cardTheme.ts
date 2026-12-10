import {
  Desktop, Cpu, MicrosoftExcelLogo, Calculator, Megaphone, Buildings, ChatsCircle, Database, Code, Cloud,
  ShieldCheck, LinkSimple, Bank, PenNib, FirstAidKit, Keyboard,
} from '@phosphor-icons/react'

export const SUBJECT_ICONS: Record<string, typeof Desktop> = {
  'computer-basics': Desktop, 'computer-fundamentals': Cpu, microsoft: MicrosoftExcelLogo, accounting: Calculator,
  'sales-marketing': Megaphone, business: Buildings, 'professional-skills': ChatsCircle, 'data-ai': Database,
  programming: Code, cloud: Cloud, 'cyber-security': ShieldCheck, blockchain: LinkSimple, finance: Bank,
  'design-automation': PenNib, healthcare: FirstAidKit, 'workplace-skills': Keyboard,
}

// Subject tile colours. Course thumbnails are in CourseArt.tsx.
export const SUBJECT_TONES: Record<string, string> = {
  'computer-basics': '#2f4a6d', 'computer-fundamentals': '#2c4f78', microsoft: '#1d5a4b', accounting: '#4b3f6e',
  'sales-marketing': '#7a3a3a', business: '#5b4a2d', 'professional-skills': '#365a60', 'data-ai': '#21476d',
  programming: '#2a3858', cloud: '#1c5876', 'cyber-security': '#3b2f52', blockchain: '#4c3a28', finance: '#173a5e',
  'design-automation': '#6a3451', healthcare: '#1e5853', 'workplace-skills': '#474b52',
}

export const CIRO_NAVY = '#0c2340'
export const CIRO_GOLD = '#c9a45c'
