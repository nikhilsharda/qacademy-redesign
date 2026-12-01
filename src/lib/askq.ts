// Ask Q: the site assistant's answer engine. Runs entirely in the browser: it matches the question
// to a topic and searches the live course catalogue. Nothing is sent anywhere until the visitor
// chooses to hand the conversation to an advisor.
import { cad, coursePath, fromPrice, getCatalog, type Course } from './catalog'
import { CIRO_LABEL } from '../data/ciro'
import { CONTACT } from '../data/site'

export type AskLink = { label: string; to: string }
export type Answer = { text: string; links?: AskLink[]; courses?: Course[]; followUps?: string[]; handoff?: boolean }

export const STARTERS = [
  'Which CIRO courses do you offer?',
  'How much do courses cost?',
  'Can I study online?',
  'Training for my team',
  'How do I enrol?',
  'Find a course for me',
]

export const HANDOFF = 'Talk to a person'

const STOP = new Set(
  'a an and are can course courses do does for from have how i in is it me my of on or the to want what which with you your learn learning about any there take class classes training program programs looking need would like please help tell find show'.split(' '),
)
const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, ' ').split(/\s+/).filter(Boolean)

/** Courses whose name, subject or summary match the question, best first. */
export function searchCourses(q: string, limit = 3): Course[] {
  const { COURSES, CATALOG } = getCatalog()
  const terms = words(q).filter((w) => w.length > 1 && !STOP.has(w))
  if (!terms.length) return []
  const subjectName = (c: Course) => CATALOG.find((s) => s.slug === c.subject)?.category ?? ''
  return COURSES.map((c) => {
    const name = c.name.toLowerCase()
    const rest = `${subjectName(c)} ${c.summary} ${c.body ?? ''}`.toLowerCase()
    let score = 0
    for (const t of terms) {
      if (new RegExp(`\\b${t.replace(/[.+#]/g, '\\$&')}`).test(name)) score += 3
      else if (rest.includes(t)) score += 1
    }
    return { c, score }
  })
    .filter((x) => x.score >= Math.min(3, terms.length + 1))
    .sort((a, b) => b.score - a.score || (a.c.price ?? 1e9) - (b.c.price ?? 1e9))
    .slice(0, limit)
    .map((x) => x.c)
}

type Topic = { test: RegExp; answer: () => Answer }

const TOPICS: Topic[] = [
  {
    test: /\b(person|human|agent|advisor|adviser|someone|call me|speak|talk to|representative)\b/,
    answer: () => ({
      text: 'Happy to connect you with an advisor. Leave your details and they will reply within one business day, with this conversation attached so you don’t have to repeat yourself.',
      handoff: true,
    }),
  },
  {
    test: /\b(ciro|finance|financial|securities|investment|invest|mutual fund|advisor ce|ce credit|continuing education|insurance|banking|bank|planner|planning|retirement|mortgage|estate|tax)\b/,
    answer: () => {
      const { COURSES } = getCatalog()
      const ciro = COURSES.filter((c) => c.body === 'CIRO')
      return {
        text: `We offer ${CIRO_LABEL} courses for advisors, planners and branch teams, in two learning paths: Retail Banking, and Financial Planning and Insurance. They run from your first securities course to advanced planning, tax and estate advice, and firms can book them for whole branches.`,
        courses: ciro.slice(0, 3),
        links: [
          { label: 'All CIRO courses', to: '/ciro' },
          { label: 'CIRO training for firms', to: '/ciro#firms' },
        ],
        followUps: ['How much do courses cost?', 'Training for my team'],
      }
    },
  },
  {
    test: /\b(price|prices|cost|costs|fee|fees|how much|expensive|cheap|afford|payment|pay|invoice|funding|grant)\b/,
    answer: () => {
      const { CATALOG } = getCatalog()
      const froms = CATALOG.map(fromPrice).filter((n): n is number => n != null)
      const low = froms.length ? Math.min(...froms) : null
      return {
        text: `Every course shows its price up front in Canadian dollars${low ? `, with courses starting from ${cad(low)}` : ''}. Some introductory courses are free. Employers get a single quote for the whole team, and an advisor can talk you through payment and funding options.`,
        links: [
          { label: 'Browse courses and prices', to: '/courses' },
          { label: 'Team pricing', to: '/for-corporate' },
        ],
        followUps: ['Find a course for me', HANDOFF],
      }
    },
  },
  {
    test: /\b(online|remote|virtual|self.?paced|in.?person|campus|campuses|location|where|victoria|vancouver|kelowna|hybrid|zoom|live)\b/,
    answer: () => ({
      text: `You can learn the way that suits you: self-paced online, or live online classes with an instructor. Our office is in Kelowna, BC, and almost every course is available anywhere in Canada.`,
      links: [
        { label: 'Self-paced courses', to: '/courses?delivery=Self-paced' },
        { label: 'Instructor-led courses', to: '/courses?delivery=Instructor-led' },
      ],
      followUps: ['How long does a course take?', 'How do I enrol?'],
    }),
  },
  {
    test: /\b(team|teams|staff|employee|employees|employer|company|corporate|organization|organisation|government|department|business|workforce|group)\b/,
    answer: () => ({
      text: 'We build training programs for teams of any size, from WorkSafeBC and federal departments to local businesses. Sessions are scheduled around your operations, delivered live or online, and managers get weekly progress reports.',
      links: [
        { label: 'Training for organizations', to: '/for-corporate' },
        { label: 'CIRO training for firms', to: '/ciro#firms' },
      ],
      followUps: [HANDOFF, 'How much do courses cost?'],
    }),
  },
  {
    test: /\b(enrol|enroll|enrolment|enrollment|register|registration|sign up|signup|apply|join|start|begin|admission)\b/,
    answer: () => ({
      text: 'Getting started is easy: pick a course, send an enquiry, and an advisor confirms your level, format, dates and price, usually within one business day. Not sure which course? Tell me what you want to learn and I’ll suggest a few.',
      links: [
        { label: 'Browse the catalogue', to: '/courses' },
        { label: 'Send an enquiry', to: '/contact-us' },
      ],
      followUps: ['Find a course for me', HANDOFF],
    }),
  },
  {
    test: /\b(how long|duration|hours|weeks|months|length|schedule|timetable|part.?time|evening|weekend)\b/,
    answer: () => ({
      text: 'Every course lists its hours on the course page. Self-paced courses move at your speed, and live courses can run as full days, half days or a custom timetable that fits around work.',
      links: [{ label: 'Browse courses', to: '/courses' }],
      followUps: ['Can I study online?', 'How do I enrol?'],
    }),
  },
  {
    test: /\b(certificate|certification|certified|exam|aws|azure|microsoft|comptia|cissp|ccsp|ceh|ec.?council|credential|accredited|accreditation)\b/,
    answer: () => ({
      text: 'You receive a Q Academy certificate when you complete a course. Many courses also prepare you for industry certifications, including AWS, Microsoft Azure, CompTIA, EC-Council and (ISC)², and our finance courses are CIRO-accredited.',
      links: [
        { label: 'AWS', to: '/courses?body=AWS' },
        { label: 'Microsoft', to: '/courses?body=Microsoft' },
        { label: 'CompTIA', to: '/courses?body=CompTIA' },
        { label: 'CIRO', to: '/ciro' },
      ],
      followUps: ['Find a course for me'],
    }),
  },
  {
    test: /\b(instructor|instructors|teacher|teachers|trainer|trainers|tutor|who teaches|teach (at|with|for) (you|q)|become an instructor)\b/,
    answer: () => ({
      text: 'Our instructors are practitioners who have done the work: they have run businesses, trained public bodies and shipped software. Want to join them? We’re always glad to hear from experienced professionals.',
      links: [
        { label: 'Meet our instructors', to: '/instructors' },
        { label: 'Become an instructor', to: '/become-an-instructor' },
      ],
    }),
  },
  {
    test: /\b(job|jobs|career at|careers|hiring|vacancy|vacancies|work at|work for)\b/,
    answer: () => ({
      text: 'We’re growing. See our open roles and what it’s like to work at Q Academy.',
      links: [
        { label: 'Careers', to: '/careers' },
        { label: 'Life at Q Academy', to: '/life-at-qacademy' },
      ],
    }),
  },
  {
    test: /\b(refund|cancel|cancellation|withdraw|money back|reschedule)\b/,
    answer: () => ({
      text: 'Our cancellation and refund policy sets out exactly how changes and refunds work. If your plans change, an advisor will help you reschedule or find the best option.',
      links: [{ label: 'Cancellations and refunds', to: '/cancellations-refund' }],
      followUps: [HANDOFF],
    }),
  },
  {
    test: /\b(contact|phone|email|address|office|reach|hours|open)\b/,
    answer: () => ({
      text: `You can reach our partnerships team on ${CONTACT.partnerships.phone} or ${CONTACT.partnerships.email}. Our office is at ${CONTACT.office.slice(0, 2).join(', ')}. Or leave your details here and an advisor will get back to you.`,
      links: [{ label: 'Contact us', to: '/contact-us' }],
      followUps: [HANDOFF],
    }),
  },
  {
    test: /\b(beginner|beginners|new to|never used|no experience|basics|older|senior|retired|age)\b/,
    answer: () => ({
      text: 'You’re in the right place. Many learners start with no experience at all, and our instructors are known for their patience. Computer Basics and Computer Fundamentals are great first steps.',
      courses: searchCourses('computer basics fundamentals level 1', 3),
      links: [{ label: 'Beginner courses', to: '/courses?level=Beginner' }],
    }),
  },
  {
    test: /^(find a course( for me)?|recommend|suggest)/,
    answer: () => {
      const { CATALOG } = getCatalog()
      return {
        text: 'Sure. What would you like to learn? Type a skill or a tool, such as Excel, Python, cyber security or project management, or pick a subject.',
        links: CATALOG.slice(0, 8).map((s) => ({ label: s.category, to: `/courses/subject/${s.slug}` })),
      }
    },
  },
  {
    test: /^(hi|hello|hey|good (morning|afternoon|evening)|thanks|thank you)\b/,
    answer: () => ({
      text: 'Hi! I’m Q, Q Academy’s assistant. Ask me about courses, prices, CIRO accreditation, online learning or training for your team.',
      followUps: STARTERS.slice(0, 4),
    }),
  },
]

export function answer(question: string): Answer {
  const q = question.toLowerCase().trim()
  if (q === HANDOFF.toLowerCase()) return TOPICS[0].answer()
  const courses = searchCourses(q)
  const topic = TOPICS.find((t) => t.test.test(q))
  if (topic) {
    const a = topic.answer()
    // A topic plus a specific course name ("price of Excel"): show the matching courses too.
    return courses.length && !a.courses && !a.handoff ? { ...a, courses } : a
  }
  if (courses.length) {
    return {
      text: `Here ${courses.length === 1 ? 'is a course' : 'are some courses'} that match. Each page shows the hours, level and price.`,
      courses,
      links: [{ label: 'Search the full catalogue', to: `/courses?q=${encodeURIComponent(question.trim())}` }],
      followUps: ['How do I enrol?', HANDOFF],
    }
  }
  return {
    text: 'Good question. I don’t have a ready answer for that one, but an advisor will. Shall I pass this to the team?',
    links: [{ label: 'Browse all courses', to: '/courses' }],
    followUps: [HANDOFF, 'Find a course for me'],
  }
}

export const courseLink = coursePath
