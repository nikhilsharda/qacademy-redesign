// Content sourced from the live Canada site (qacademy.ca),
// the "QAcademy Brochure - V2" catalogue and the CIRO course folder.

export const CONTACT = {
  office: ['2654 Norris Road', 'Kelowna, British Columbia', 'Canada V1X 7L9'],
  // Student enquiries (info@) and partnerships (sales@). Both inboxes confirmed active, 4 Dec 2026.
  // phone: general line from Tejal, as { label: '+1 250 555 0100', href: 'tel:+12505550100' }. It appears on
  // Contact us, How to enrol, the FAQ and Ask Q as soon as it is set.
  general: { email: 'info@qacademy.ca', phone: null as { label: string; href: string } | null },
  partnerships: { email: 'sales@qacademy.ca' },
  social: {
    linkedin: 'https://www.linkedin.com/company/qacademy/',
    facebook: 'https://www.facebook.com/QAcademyCA',
  },
}

export const CLIENTS = [
  'WorkSafeBC',
  'National Defence, Government of Canada',
  'Workers’ Compensation Board of Alberta',
  'BC Association of Aboriginal Friendship Centres',
  'British Columbia Investment Management Corporation',
  'Fisheries and Oceans Canada',
  'Victoria Coalition to End Homelessness',
  'Capital Regional District',
  'WorkBC',
  'Correctional Service Canada',
  'Sutton Group',
  'Saanich Police',
  'Esquimalt Fire Department',
  'GT Hiring',
  'Smart Dolphins',
]

// Logos for the "organizations we have trained" strip (public/media/clients). Sources are recorded
// in docs/client-logos.md. dark: the file is a white logo and needs darkening on a light tile.
export const CLIENT_LOGOS: { name: string; src: string; dark?: boolean; h?: number }[] = [
  { name: 'WorkSafeBC', src: '/media/clients/worksafebc.svg', h: 30 },
  { name: 'National Defence, Government of Canada', src: '/media/clients/national-defence.svg', h: 38 },
  { name: 'Workers’ Compensation Board of Alberta', src: '/media/clients/wcb-alberta.svg', h: 40 },
  { name: 'BC Association of Aboriginal Friendship Centres', src: '/media/clients/bcaafc.png', h: 52 },
  { name: 'British Columbia Investment Management Corporation (BCI)', src: '/media/clients/bci.svg', h: 40 },
  { name: 'Fisheries and Oceans Canada', src: '/media/clients/dfo.svg', h: 30 },
  { name: 'Alliance to End Homelessness in the Capital Region', src: '/media/clients/vceh.svg', h: 40 },
  { name: 'Capital Regional District', src: '/media/clients/crd.png', h: 42 },
  { name: 'WorkBC', src: '/media/clients/workbc.svg', h: 34 },
  { name: 'Sutton Group', src: '/media/clients/sutton.svg', dark: true, h: 30 },
  { name: 'Saanich Police', src: '/media/clients/saanich-police.png', h: 46 },
  { name: 'Esquimalt Fire Rescue, Township of Esquimalt', src: '/media/clients/esquimalt-fire.png', h: 38 },
  { name: 'Smart Dolphins IT Solutions', src: '/media/clients/smart-dolphins.png', dark: true, h: 30 },
]

export const WHY = [
  { title: 'One-on-one or small groups', body: 'Train alone with an instructor or with your team, in live sessions or self-paced.' },
  { title: 'Weekly progress reports', body: 'Learners and managers see what was covered and what comes next.' },
  { title: 'Flexible scheduling', body: 'Full days, half days or a custom timetable that fits around work.' },
  { title: 'Multilingual instructors', body: 'Support for learners who are more comfortable in another language.' },
  { title: 'Industry practitioners', body: 'Instructors who have run businesses, trained public bodies and shipped software.' },
  { title: 'A dedicated support contact', body: 'One person to call about enrolment, invoices and scheduling.' },
]

export const INSTRUCTORS = [
  {
    name: 'Catherine Hovestad',
    focus: 'Computer applications and workforce re-entry',
    bio: '18 years in adult education and technology training. Has trained teams at Vancouver Island Health Authority, Canada Revenue Agency and Sun Life Assurance Company of Canada.',
  },
  {
    name: 'Ben J. Cote',
    focus: 'Computer basics, Microsoft Office and Adobe Creative Suite',
    bio: 'Ran a full-service computer business for more than two decades. Certified graphic designer who has taught Photoshop through the Edmonton School Board and Canadore College.',
  },
  {
    name: 'Leslie Borerwe',
    focus: 'Microsoft 365, customer service and sales management',
    bio: 'Corporate trainer with over ten years in business and digital skills. PhD candidate in Innovation and Organizational Creativity.',
  },
  {
    name: 'Shruti Shrivastava',
    focus: 'Leadership, soft skills, animation and graphic design',
    bio: 'Corporate trainer and facilitator with more than 20 years of experience. Award-winning animator whose short film “Kulhad” was made for a corporate project.',
  },
  {
    name: 'Shantanu Tambat',
    focus: 'AI, generative AI and sales',
    bio: '20 years across media, technology and business skills. Teaches AI literacy, prompt engineering, sales and digital marketing.',
  },
]

export const FORMATS = [
  { name: 'Self-paced', body: 'Online modules with instructor check-ins. Lowest cost per learner.' },
  { name: 'Live online', body: 'Scheduled live classes with an instructor, online from anywhere in Canada.' },
  { name: 'Self-paced plus live', body: 'Self-paced modules combined with scheduled live online workshops.' },
]

// The ten questions from the live qacademy.ca FAQ, with answers rewritten for clarity.
export const FAQ = [
  {
    q: 'What is Q Academy?',
    a: 'Q Academy is a Canadian training institution, founded in British Columbia in 2015. We help working professionals, employers and government teams build practical skills, from computer basics and Microsoft applications to data, cyber security and finance.',
  },
  {
    q: 'Where are you based?',
    a: 'Our corporate office is in Kelowna, British Columbia. All our courses run online, either self-paced or live online with an instructor, so you can learn with us from anywhere in Canada.',
  },
  {
    q: 'What does Q Academy offer its students?',
    a: 'A full course catalogue, live instructors who know you by name, a training plan built around your goals, weekly progress reports, full access to our online learning platform and one support contact for everything from scheduling to invoices.',
  },
  {
    q: 'How long does it take to complete a course?',
    a: 'Every course lists its hours up front, so you know exactly what to plan for. Self-paced courses move at your speed, and live courses can run as full days, half days or a timetable that fits around your work.',
  },
  {
    q: 'Do you offer online learning?',
    a: 'Yes, and it is one of our strengths. Choose self-paced study, live online classes with an instructor, or boot camps and certificate programs that run online.',
  },
  {
    q: 'How do I enrol?',
    a: 'Pick a course, select Add to cart and pay securely online. Your access details arrive by email, and you sign in to the student dashboard in your browser. Not sure which course? Talk to an advisor.',
  },
  {
    q: 'I’m well beyond my college years. Can I still enrol?',
    a: 'Absolutely. Many of our learners are returning to study, changing careers or upgrading their skills later in life. Our courses are designed for adults of every age, from 17 to 60 and beyond, and our instructors are known for their patience and support.',
  },
  {
    q: 'Can I choose any course to begin with?',
    a: 'Yes. Start wherever your interests and goals take you. Browse by subject, search by name or filter by length, and if you are unsure where to begin, an advisor will help you find the best starting point.',
  },
  {
    q: 'Do I need my own computer?',
    a: 'A laptop or desktop with a webcam and internet connection gives you the best experience in live classes. You can also review self-paced material on a phone or tablet whenever it suits you. Each course page lists everything you need, so there are no surprises.',
  },
  {
    q: 'Can I apply to teach?',
    a: 'We would love to hear from you. If you have expertise in your subject, instructional design or online teaching, apply through our Become an Instructor page and share your experience.',
  },
]

// Field options kept from the original enquiry form so downstream tracking stays intact.
export const PROGRAM_OPTIONS = [
  'Computer Fundamentals',
  'Microsoft Program',
  'Sales Training',
  'Customer Service Program',
  'Quickbooks',
  'Finance',
  'CIRO training for a firm or branch',
  'Corporate or government training',
  'Teaching at Q Academy',
  'Partnership',
  'Affiliate program',
  'Careers at Q Academy',
]
