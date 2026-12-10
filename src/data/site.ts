// Content sourced from the live Canada site (qacademy.ca),
// the "QAcademy Brochure - V2" catalogue and the CIRO course folder.

export const CONTACT = {
  office: ['2654 Norris Road', 'Kelowna, British Columbia', 'Canada V1X 7L9'],
  // info@ everywhere, partnerships included (change list item 24). info@ and sales@ confirmed active, 4 Dec 2026.
  // phone: general line from Tejal, as { label: '+1 250 555 0100', href: 'tel:+12505550100' }. It appears on
  // Contact us, How to enrol, the FAQ and Ask Q as soon as it is set.
  general: { email: 'info@qacademy.ca', phone: null as { label: string; href: string } | null },
  partnerships: { email: 'info@qacademy.ca' },
  social: {
    linkedin: 'https://www.linkedin.com/company/qacademy/',
    facebook: 'https://www.facebook.com/QAcademyCA',
  },
}

// Organizations whose staff have trained with Q Academy, shown as plain text. Compliance review,
// 9 Dec 2026 (R1): no client logos without written permission from each body. Government and WorkBC
// marks are restricted and imply endorsement. The logo files stay in public/media/clients for later.
export const TRAINED_ORGS = [
  'WorkSafeBC',
  'National Defence, Government of Canada',
  'Workers’ Compensation Board of Alberta',
  'Correctional Service Canada',
  'Fisheries and Oceans Canada',
  'British Columbia Investment Management Corporation (BCI)',
  'Capital Regional District',
  'WorkBC',
  'Saanich Police',
  'Esquimalt Fire Rescue',
  'BC Association of Aboriginal Friendship Centres',
  'Alliance to End Homelessness in the Capital Region',
  'Sutton Group',
  'GT Hiring Solutions',
  'Smart Dolphins IT Solutions',
]

// Google Business Profile rating, shown with its source, review count and as-of date (compliance C5).
// Update all three together when the profile is rechecked.
export const GOOGLE_RATING = { rating: 4.4, count: 7, asOf: 'December 2026' }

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
    a: 'Online courses in data, cloud, AI, cyber security, Microsoft applications and finance, taught live by an instructor or self-paced. Selected courses end with a hands-on project you can add to your portfolio, and every course ends with a Q Academy certificate of completion.',
  },
  {
    q: 'How long does it take to complete a course?',
    a: 'Each course page shows the total hours and the length in weeks. For example, a 30-hour live course with 4 hours of class a week takes about 8 weeks. Self-paced courses move at your speed.',
  },
  {
    q: 'Do you offer online learning?',
    a: 'Yes. All courses are online. Self-paced courses open on our learning platform as soon as you enrol. Live courses are taught by an instructor over Zoom in scheduled classes (Pacific Time), in a small group or one-on-one.',
  },
  {
    q: 'How do I enrol?',
    a: 'Pick a course, select Add to cart and pay online by card through Stripe. Your access details arrive by email, and you sign in to the student dashboard in your browser. Not sure which course? Talk to an advisor.',
  },
  {
    q: 'I’m well beyond my college years. Can I still enrol?',
    a: 'Absolutely. Many of our learners are returning to study, changing careers or upgrading their skills later in life. Our courses are designed for adults of every age, and our instructors are known for their patience and support.',
  },
  {
    q: 'Can I choose any course to begin with?',
    a: 'Yes. Start wherever your interests and goals take you. Browse by subject, search by name or filter by length, and if you are unsure where to begin, an advisor will help you find the best starting point.',
  },
  {
    q: 'Do I need my own computer?',
    a: 'Yes. You need a laptop or desktop (not a phone or tablet), an up-to-date Chrome or Edge browser and reliable internet. Live classes also need a webcam and microphone. Each course page lists anything extra.',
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
