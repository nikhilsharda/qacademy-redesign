// Instructors, careers and culture content rebuilt from qacademy.ca
// (/instructors, /careers, /life-at-qacademy). Photos downloaded from qacademy.ca.

export type Instructor = { slug: string; name: string; credential: string; focus: string; years: string; photo?: string; bio?: string }

const P = (f: string) => `/media/instructor/${f}.jpg`

const ALL_INSTRUCTORS: Instructor[] = [
  { slug: 'ben-j-cote', name: 'Ben J. Cote', credential: 'Certified Graphic Designer', focus: 'Adobe Creative Cloud, computer fundamentals, Microsoft Office, sales, marketing and customer service', years: '30+', photo: P('Ben_J_Cote'), bio: 'Ran a full-service computer business for more than two decades. Has taught Photoshop through the Edmonton School Board adult education program and Canadore College.' },
  { slug: 'leslie-borerwe', name: 'Leslie Borerwe', credential: 'PhD, Innovation and Organizational Creativity', focus: 'Business and digital skills, soft skills, computer fundamentals, Microsoft Office, sales and customer service', years: '10+', photo: P('Leslie_Borerwe'), bio: 'Corporate trainer delivering Microsoft 365, customer service, time management, communication, negotiation and sales management.' },
  { slug: 'catherine-hovestad', name: 'Catherine Hovestad', credential: 'Adult Education Specialist', focus: 'Computer basics and fundamentals, Microsoft Office', years: '18+', photo: P('Catherine_Hovestad'), bio: 'Tailors training to each learner and supports workforce re-entry. Has trained teams at Vancouver Island Health Authority, Canada Revenue Agency and Sun Life.' },
  { slug: 'shruti-shrivastava', name: 'Shruti Shrivastava', credential: 'PGDBM', focus: 'Animation, soft skills, computer fundamentals, marketing, customer care and block-based coding', years: '17+', photo: P('shruti'), bio: 'Corporate trainer and facilitator. Her animated short film “Kulhad” won an award for a corporate project.' },
  { slug: 'shantanu-tambat', name: 'Shantanu Tambat', credential: 'B.Com, Diploma in Animation and VFX', focus: 'Digital marketing, animation, graphics and VFX', years: '17+', photo: P('tutor4'), bio: 'Industry expert across media, technology and business skills. Teaches AI literacy, prompt engineering, sales and digital marketing.' },
  { slug: 'gaurav-hajela', name: 'Dr. Gaurav Hajela', credential: 'PhD, Computer Science', focus: 'Data analytics, machine learning, big data and high-performance computing', years: '8+', photo: P('tutor2') },
  { slug: 'amit-kumar-singh', name: 'Amit Kumar Singh', credential: 'M.Tech', focus: 'Cyber security and ethical hacking', years: '9+' },
  { slug: 'ivaturi-sai-vighnesh', name: 'Ivaturi Sai Vighnesh', credential: 'B.Tech', focus: 'Data science', years: '4+', photo: P('vighnesh') },
  { slug: 'km-prasunamba', name: 'K.M. Prasunamba', credential: 'BSc IT, GNIIT, GSA, MCSD, MCAD', focus: 'Java full stack, MERN and MEAN stack development', years: '16+', photo: P('prasunamba') },
  { slug: 'alisha-khan', name: 'Alisha Khan', credential: 'B.Tech, B.Ed', focus: 'Block-based programming (Scratch, Code.org, Thunkable), Python and Java', years: '8+', photo: P('alisha') },
  { slug: 'harsimran-kaur', name: 'Harsimran Kaur', credential: 'MCA', focus: 'JavaScript, Java, AR and VR, Python, web and React Native development, machine learning and AI', years: '8+', photo: P('harsimran') },
  { slug: 'amrin-siddique', name: 'Amrin Siddique', credential: 'MBA', focus: 'Block coding in Scratch, Code.org and Thunkable', years: '6+', photo: P('amrin') },
  { slug: 'mukesh-kumar', name: 'Mukesh Kumar', credential: 'MCA', focus: 'Artificial intelligence, machine learning, Python, data analysis and visualization', years: '8+', photo: P('MukeshKumar') },
  { slug: 'sudhanshu-mishra', name: 'Sudhanshu Mishra', credential: 'B.Tech, Computer Science', focus: 'Data science', years: '2+', photo: P('SudhanshuMishra') },
  { slug: 'amit-jain', name: 'Amit Jain', credential: 'B.Com (Hons), PG Diploma in Film and Video Studies', focus: 'Digital marketing', years: '20+', photo: P('AmitJain') },
  { slug: 'ritesh-mukherjee', name: 'Ritesh Mukherjee', credential: 'Software engineer', focus: 'Python, Scala, core and advanced Java, Spring, Spring Boot and JPA', years: '11+', photo: P('RiteshMukherjee') },
  { slug: 'raunak-ansari', name: 'Raunak Ansari', credential: 'M.Tech (CSE)', focus: 'AI and ML, Java, C and SQL', years: '1+', photo: P('RaunakAnsari') },
  { slug: 'dev-prakash-vishwakarma', name: 'Dev Prakash Vishwakarma', credential: 'Python, Django, hardware and networking', focus: 'Web design and development (HTML, CSS, JavaScript, Bootstrap, PHP, SQL) and Python', years: '13+', photo: P('DevPrakashVishwakarma') },
  { slug: 'annie-antony', name: 'Annie Antony', credential: 'M.Tech (IT)', focus: 'JavaScript, web development, Python and AI', years: '6+', photo: P('AnnieAntony') },
  { slug: 'chirantan-lonkar', name: 'Chirantan Lonkar', credential: 'B.E., MBA', focus: 'Data science, machine learning, business intelligence, Python, SQL and AWS', years: '5+', photo: P('ChirantanLonkar') },
  { slug: 'anand-shrivastava', name: 'Anand Shrivastava', credential: 'BCA, Web Development', focus: 'React and Node.js', years: '8+', photo: P('AnandShrivastava') },
  { slug: 'sahil-nagpal', name: 'Sahil Nagpal', credential: 'D.Ed', focus: 'Soft skills and life coaching; published author', years: '15+', photo: P('SahilNagpal') },
  { slug: 'purvi-shet', name: 'Purvi Shet', credential: 'B.E. (IT), Executive MBA', focus: 'AWS and cloud', years: '11+' },
  { slug: 'prosenjeet-saha', name: 'Prosenjeet Saha', credential: 'MCA, MBA', focus: 'Azure, AWS, GCP, data science, AI, big data, Python, Java, SQL, MongoDB, DevOps, Hadoop and Scala', years: '15+' },
  { slug: 'ambadi-s-nair', name: 'Ambadi S Nair', credential: 'MSc, Computer Science', focus: 'Python, Roblox, Blender, Scratch and Arduino projects', years: '3+' },
  { slug: 'manan-aggarwal', name: 'Manan Aggarwal', credential: 'B.Tech, Computer Science', focus: 'Data science, Power BI and Python', years: '4+' },
  { slug: 'ujwal-abhonkar', name: 'Ujwal Abhonkar', credential: 'B.E., M.E.', focus: 'Enterprise and AWS training for IBM, Accenture, TCS and others, rated above 4.8 out of 5', years: '12+' },
  { slug: 'anudeep-peddi', name: 'Anudeep Peddi', credential: 'PhD, Electronics and Communication Engineering', focus: 'Data science, machine learning, deep learning and Python', years: '8+' },
  { slug: 'chennaveer-r-jogur', name: 'Chennaveer R Jogur', credential: 'M.Tech', focus: 'Data science and artificial intelligence', years: '8+' },
  { slug: 'brijesh-kumar-pandey', name: 'Brijesh Kumar Pandey', credential: 'B.Tech, Computer Science', focus: 'Data science, project management and business analysis', years: '5+' },
  { slug: 'shubhanshu-verma', name: 'Shubhanshu Verma', credential: 'BCA, MBA', focus: 'HTML, Python, Java and SQL', years: '4+' },
  { slug: 'dadi-bhanu-pratap', name: 'Dadi Bhanu Pratap', credential: 'B.Tech', focus: 'Cyber security and Python', years: '4+' },
  { slug: 'sambit-ray', name: 'Sambit Ray', credential: 'M.Tech', focus: 'Data science', years: '15+' },
  { slug: 'msv-rama-raju', name: 'M S V Rama Raju', credential: 'M.Tech', focus: 'Cyber security and Python', years: '3+' },
  { slug: 'riya-kumari', name: 'Riya Kumari', credential: 'B.Tech', focus: 'Web development, machine learning, data science and MySQL', years: '3+' },
  { slug: 'om-upadhyay', name: 'Om Upadhyay', credential: 'Undergraduate', focus: 'Robotics, electronics and Python', years: '5+' },
  { slug: 'armaan-sidana', name: 'Armaan Sidana', credential: 'B.Com', focus: 'Web app security, network penetration testing, APIs and ransomware risk', years: '3+' },
  { slug: 'saurabh-tripathi', name: 'Saurabh Tripathi', credential: 'M.Tech', focus: 'Data science, machine learning, deep learning, NLP and Python', years: '5+' },
  { slug: 'keshav-kaushik', name: 'Keshav Kaushik', credential: 'PhD, Computer Science and Engineering', focus: 'Cyber security, digital forensics, IoT and blockchain', years: '9+' },
  { slug: 'mitesh-dhruv', name: 'Mitesh Dhruv', credential: 'B.E.', focus: 'DevOps', years: '3+' },
  { slug: 'pratyush-srivastava', name: 'Pratyush Srivastava', credential: 'B.Tech', focus: 'Python, data structures and data science', years: '2+' },
  { slug: 'neha-sheikh', name: 'Neha Sheikh', credential: 'BCA', focus: 'Django, Python, Java, C and C++', years: '1+' },
  { slug: 'monika-bairwa', name: 'Monika Bairwa', credential: 'B.Tech', focus: 'Big data', years: '1+' },
  { slug: 'sakshi-bhati', name: 'Sakshi Bhati', credential: 'MCA', focus: 'Python', years: '5+' },
  { slug: 'ankur-jain', name: 'Ankur Jain', credential: 'PGDBA, Microsoft Certified Trainer', focus: 'Azure AI (AI-102), Azure administration (AZ-104) and Power Platform (PL-400, PL-600)', years: '14+' },
  { slug: 'vikram-verma', name: 'Vikram Verma', credential: 'PGDCA', focus: 'Java full stack', years: '9+' },
  { slug: 'mohd-imitiaz', name: 'Mohd Imitiaz', credential: 'B.Tech', focus: 'Java full stack', years: '10+' },
  { slug: 'gaurav-rai', name: 'Gaurav Rai', credential: 'B.Sc., DMCA', focus: 'Digital marketing', years: '10+' },
  { slug: 'sweetha-neelgundh', name: 'Sweetha Neelgundh', credential: 'BCA, MBA', focus: 'Digital marketing', years: '6+' },
  { slug: 'sandeep-kumar', name: 'Sandeep Kumar', credential: 'Data scientist', focus: 'Data science', years: '7+' },
  { slug: 'shubham-basu', name: 'Shubham Basu', credential: 'B.Com, MBA', focus: 'Financial accounting', years: '8+' },
  { slug: 'basishta-chatterjee', name: 'Basishta Chatterjee', credential: 'PhD', focus: 'Managerial economics', years: '18+' },
]

// Only people with a signed agreement and written consent on file are shown (change list items 26-28,
// Appendix G). Consent recorded: Mukesh Kumar, Amit Jain, Raunak Ansari, Meher (no profile yet),
// Dev Vishwakarma, Sahil Nagpal, Anand Srivastava, Ritesh Mukherjee and Basishta Chatterjee.
// Add a slug here only when HR confirms the agreement and consent; remove it within 10 business days of exit.
const CONSENT_ON_FILE = ['mukesh-kumar', 'amit-jain', 'raunak-ansari', 'dev-prakash-vishwakarma', 'sahil-nagpal', 'anand-shrivastava', 'ritesh-mukherjee', 'basishta-chatterjee']
export const INSTRUCTORS = ALL_INSTRUCTORS.filter((i) => CONSENT_ON_FILE.includes(i.slug))

// Master Instructors, shown with photos (agreed with Tejal, 30 November): from the Appendix G shortlist,
// only those with consent on file. Add more as consent and contracts arrive (target 10 to 15).
const FEATURED = ['mukesh-kumar', 'ritesh-mukherjee', 'raunak-ansari', 'dev-prakash-vishwakarma']
export const FEATURED_INSTRUCTORS = FEATURED.flatMap((s) => INSTRUCTORS.find((i) => i.slug === s) ?? [])

// ---------- careers (qacademy.ca/careers) ----------
export type Role = { slug: string; title: string; summary: string; team: string; location: string; mode: string }

export const ROLES: Role[] = [
  { slug: 'vp-workforce-development-and-partnerships', title: 'VP, Workforce Development and Partnerships, Canada', summary: 'Own Q Academy’s full Canadian revenue: employer accounts, government funding and the programs that serve both.', team: 'Leadership', location: 'Vancouver, BC', mode: 'On-site' },
  { slug: 'director-employer-partnerships-and-training-solutions', title: 'Director, Employer Partnerships and Training Solutions', summary: 'Turn employer conversations into signed training cohorts, and lead the team that does the same.', team: 'Leadership', location: 'Vancouver, BC', mode: 'On-site' },
  { slug: 'manager-employer-training-grants', title: 'Manager, Employer Training Grants', summary: 'Help employers cut their training costs through the BC Employer Training Grant, without promising what is not yet approved.', team: 'Government and Funding', location: 'Vancouver, BC', mode: 'On-site' },
  { slug: 'manager-government-proposals-and-rfps', title: 'Manager, Government Proposals and RFPs', summary: 'Find the right public tenders, decide which ones to pursue, and write proposals that score.', team: 'Government and Funding', location: 'Vancouver, BC', mode: 'On-site' },
  { slug: 'manager-ai-and-digital-workforce-programs', title: 'Manager, AI and Digital Workforce Programs', summary: 'Own the AI, IT, cloud and cyber security training catalogue, so what we sell is current, well taught and profitable.', team: 'Training Programs', location: 'Vancouver, BC', mode: 'On-site' },
  { slug: 'manager-workplace-skills-and-compliance-programs', title: 'Manager, Workplace Skills and Compliance Programs', summary: 'Make sure every first aid, WHMIS, forklift and safety course we sell is certified correctly, delivered well and renewed.', team: 'Training Programs', location: 'Vancouver, BC', mode: 'On-site' },
  { slug: 'sales-operations-and-crm-manager', title: 'Sales Operations and CRM Manager', summary: 'Run the CRM as the single source of truth, and tell the VP what the numbers mean every Monday.', team: 'Sales Operations', location: 'Vancouver, BC', mode: 'On-site' },
  { slug: 'employer-partnerships-manager-bc-and-college-programs', title: 'Employer Partnerships Manager, British Columbia and College Programs', summary: 'Win BC employer training deals and coordinate delivery through our four partner colleges.', team: 'Employer Partnerships', location: 'Vancouver, BC', mode: 'Field-based' },
  { slug: 'employer-partnerships-manager-western-canada', title: 'Employer Partnerships Manager, Western Canada', summary: 'Open a new market for Q Academy across Alberta and the Prairies, starting from zero.', team: 'Employer Partnerships', location: 'Calgary, AB', mode: 'Field-based' },
  { slug: 'employer-partnerships-manager-national-accounts', title: 'Employer Partnerships Manager, National Accounts', summary: 'Build multi-year training partnerships with national employers and associations, and grow our presence in Ontario.', team: 'Employer Partnerships', location: 'Toronto, ON', mode: 'Field-based' },
  { slug: 'account-manager-employer-cohorts-and-renewals', title: 'Account Manager, Employer Cohorts and Renewals', summary: 'Look after employers from the first signed contract onward, so they come back for a second cohort and a third.', team: 'Employer Partnerships', location: 'Vancouver, BC', mode: 'On-site' },
]

export const ROLES_POSTED = '2026-11-19'

export const HIRING_STEPS = [
  { title: 'Apply', body: 'Share your resume and tell us what you are looking for.', time: 'About 5 minutes' },
  { title: 'Talk', body: 'A friendly conversation with our team about the role.', time: '30 minutes' },
  { title: 'Show', body: 'A short, realistic exercise related to the role.', time: '2 hours at most' },
  { title: 'Meet', body: 'Talk with your future manager and teammates, and bring your questions.', time: 'Up to 2 hours' },
  { title: 'Decide', body: 'We share a clear decision and next steps.', time: 'Within 5 working days' },
]

export const CAREER_FAQ = [
  { q: 'Do you charge a fee at any point in hiring?', a: 'No. We never ask for payment during hiring. If anything feels suspicious, contact us before you respond.' },
  { q: 'Can I apply for more than one role?', a: 'Yes. Tell us which roles interest you and we will consider you for each one that fits.' },
  { q: 'Will the skills task take up my weekend?', a: 'No. The exercise is short and realistic, and takes two hours at most.' },
  { q: 'I need an adjustment for an interview. What should I do?', a: 'Tell us what you need when you apply or when we contact you. Interview adjustments are available on request.' },
  { q: 'Do these roles involve travel?', a: 'Field-based roles involve regular travel to meet employers. On-site roles are based at our Vancouver office.' },
]

// ---------- life at Q Academy (qacademy.ca/life-at-qacademy) ----------
export const VALUES = [
  { q: 'Who learns from this?', name: 'Learners first', body: 'Every decision starts with the person studying at 11 pm after a full shift. If a change does not help them learn, finish or get hired, it waits.' },
  { q: 'What would a beginner miss?', name: 'Clarity over cleverness', body: 'We write and teach for the newest person in the room. Plain words, worked examples, no assumed knowledge.' },
  { q: 'What is the smallest useful version?', name: 'Ship, then sharpen', body: 'Put something real in front of learners early, then improve it with what they tell us.' },
  { q: 'Who else should know this?', name: 'Teach what you learn', body: 'Knowledge is shared, written down and taught on. Nobody should need to be in the room to know why.' },
  { q: 'Did it change something for someone?', name: 'Own the outcome', body: 'We measure success by what learners and employers can do afterwards, not by what we shipped.' },
]

export const HABITS = [
  { title: 'Everyone teaches', body: 'Each of us runs one internal session a quarter. SQL joins, negotiation, sourdough. If you know it, someone here wants to learn it.' },
  { title: 'Every course, free', body: 'Full access to the Q Academy catalogue from day one.' },
  { title: 'Write it down', body: 'Decisions live in shared docs, so nobody needs to be in the room to know why.' },
  { title: 'Learner hour', body: 'Once a month every team, sales and operations included, joins a live class or a learner call.' },
  { title: 'One team, three cities', body: 'Vancouver, Calgary and Toronto, with field roles meeting employers and a few shared hours each day.' },
  { title: 'Demo day', body: 'Every second Friday teams show unfinished work. Feedback beats polish.' },
]

export const DAY_IN_THE_LIFE = [
  { time: '8:30', title: 'Pipeline in the CRM', body: 'Yesterday’s meetings get logged with outcomes and a next step before the coffee cools.' },
  { time: '10:00', title: 'Site visit', body: 'A fleet manager explains why new drivers keep failing their first safety audit.' },
  { time: '12:30', title: 'Grant check', body: 'The grants lead confirms the employer is likely eligible. Nobody promises funding yet.' },
  { time: '14:30', title: 'Proposal draft', body: 'It names the delivering college, the cohort size and the outcome the employer asked for.' },
  { time: '16:30', title: 'Post-cohort review', body: 'A hospitality client rates the last cohort and asks what comes next.' },
]

export const FIRST_90_DAYS = [
  { when: 'Day 1', title: 'Welcome', body: 'Laptop, logins and a buddy from another team. Your first-week plan is already written.' },
  { when: 'Week 1', title: 'Listen', body: 'Sit in on a live class and talk to an employer partner about why they chose us.' },
  { when: 'Day 30', title: 'Ship', body: 'Your first piece of real work reaches learners or partners. You and your buddy review it.' },
  { when: 'Day 90', title: 'Grow', body: 'You and your manager agree what you will own next, and which course you will take to get there.' },
]
