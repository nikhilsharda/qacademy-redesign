import { CheckCircle } from '@phosphor-icons/react'
import { Container, PageHeader } from '../components/ui'
import EnquiryForm from '../components/EnquiryForm'
import { useMeta } from '../lib/meta'

type Kind = 'instructor' | 'partner' | 'affiliate'

const CONTENT: Record<Kind, { meta: string; title: string; intro: string; points: string[]; program: string; message: string; submit: string }> = {
  instructor: {
    meta: 'Become an Instructor',
    title: 'Teach with Q Academy',
    intro: 'Share your expertise with working professionals across Canada. We work with practitioners in technology, data, business, design and adult education.',
    points: ['Subject expertise you can teach live or online', 'Experience in instructional design, online teaching or technology integration', 'Flexible schedules: full days, half days or evenings', 'Our learning management system and support team behind you'],
    program: 'Teaching at Q Academy',
    message: 'Subjects I teach and my experience:',
    submit: 'Send my details',
  },
  partner: {
    meta: 'Become a Partner',
    title: 'Partner with Q Academy',
    intro: 'Work with us to train your employees, students or members. We build programs for employers, colleges and associations, scheduled around your operations.',
    points: ['Custom programs for teams of any size', 'Delivery live online or self-paced', 'Role-based assessments and progress reports', 'Programs for colleges, associations and public bodies'],
    program: 'Partnership',
    message: 'Our organization and what we would like to achieve:',
    submit: 'Start a conversation',
  },
  affiliate: {
    meta: 'Become an Affiliate',
    title: 'Join the affiliate program',
    intro: 'Recommend Q Academy courses to your audience or clients. Tell us about your platform and how you would like to work with us.',
    points: ['For educators, career coaches, communities and publishers', 'A catalogue of courses across technology, business and finance', 'A partnerships contact for questions and reporting', 'Terms agreed with you before you start'],
    program: 'Affiliate program',
    message: 'My platform or audience:',
    submit: 'Apply to join',
  },
}

export default function WorkWithUs({ kind }: { kind: Kind }) {
  const c = CONTENT[kind]
  useMeta(c.meta, c.intro)
  return (
    <>
      <PageHeader eyebrow="Work with us" title={c.title} intro={c.intro} />
      <Container className="grid gap-12 py-14 sm:py-16 lg:grid-cols-[1fr_1.3fr]">
        <ul className="space-y-3">
          {c.points.map((p) => (
            <li key={p} className="flex gap-3 rounded-2xl border border-line bg-surface p-5 leading-relaxed">
              <CheckCircle size={22} weight="fill" className="mt-0.5 shrink-0 text-accent" />
              {p}
            </li>
          ))}
        </ul>
        <EnquiryForm defaultProgram={c.program} defaultMessage={c.message} submitLabel={c.submit} />
      </Container>
    </>
  )
}
