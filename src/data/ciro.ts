// CIRO-approved courses, from Drive: "CIRO Finance Courses / CIRO Finance courses.xlsx" (approval status)
// and "CIRO Course Outlines" (one outline per course). Copy is rewritten for the web; module titles follow the outlines.

export type CiroProgram = 'Retail Banking' | 'Financial Planning and Insurance'

// CIRO CE wording (change list items 1-9, Appendix A). Each of the 15 courses below is accredited for
// 20.00 Professional Development credits on the CIRO-ID list and on CERTS (MFD), CE Cycle 11.
// Never write "CIRO-approved", "approved by CIRO", "endorsed" or "aligned with national regulatory
// standards", never use the CIRO logo, and never show a count of courses.
export const CIRO_CE = {
  badge: 'CIRO CE accredited · 20 PD credits',
  credits: 20,
  cycle: 'Cycle 11 (2026–2027)',
  heading: 'CIRO CE-accredited courses for advisors, planners and branch teams.',
  firms: 'One course covers the full 20-credit Professional Development requirement for the cycle. It does not count toward Compliance credits.',
  disclaimer:
    'Credits are subject to your sponsoring firm’s acceptance. Please confirm with your compliance team how this course applies to your CE requirements. CE credit cannot be claimed twice for the same course unless the course content has changed. On completion you receive a Q Academy certificate for your CE records; it is not a professional designation.',
}

// CIRO-ID course IDs, from the CIRO Course ID List Ramkumar Venkatasamy sent on 9 Dec 2026
// (Cycle 11, 2026–2027, PD category, 20 credits each). That list titles 26-0395P "Personal Financial
// Services Advice"; the site keeps "Personal Financial Services" per the 9 Dec compliance review (C4).
export const CIRO_COURSE_IDS: Record<string, string> = {
  'personal-financial-services': '26-0395P',
  'advanced-legal-estate-and-tax-advisory-aleta': '26-0840P',
  'foundations-of-lending-retirement-and-insurance': '26-0844P',
  'advanced-financial-planning-strategies': '26-0845P',
  'canadian-investment-and-securities-essentials': '26-0869P',
  'comprehensive-financial-planning-enhancement': '26-0870P',
  'ethical-standards-in-insurance-practice': '26-0871P',
  'mutual-fund-strategy-and-client-advisory-program': '26-0872P',
  'professional-financial-planning-certification': '26-0874P',
  'consumer-lending-and-mortgage-planning': '26-1059P',
  'strategic-business-development-in-banking': '26-1107P',
  'organizational-leadership-and-team-dynamics': '26-1108P',
  'investment-and-portfolio-planning': '26-1110P',
  'strategic-retirement-savings': '26-1111P',
  'strategic-financial-planning-program': '26-1256P',
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')
/** The CE wording, only for the accredited courses listed in CIRO_COURSES. */
export const ciroLabelFor = (name: string) => (CIRO_COURSES.some((c) => norm(c.name) === norm(name)) ? CIRO_CE : null)

// Neutral names for the finance track, used in navigation and headings.
export const CIRO_LABEL = 'Finance and CIRO'
export const CIRO_SHORT = 'Finance and CIRO'

export type CiroModule = { title: string; topics?: string[] }

export type CiroCourse = {
  slug: string
  name: string
  program: CiroProgram
  hours: number
  summary: string
  about: string[]
  learn: string[]
  modules: CiroModule[]
  audience: string[]
  /** Professional Development credits per the accreditation letter. */
  ceCredits: number
}

export const CIRO_PROGRAMS: { name: CiroProgram; intro: string }[] = [
  {
    name: 'Retail Banking',
    intro: 'Securities, client advice, lending and branch leadership for people who work in or around a bank.',
  },
  {
    name: 'Financial Planning and Insurance',
    intro: 'Planning, tax, estate, retirement and insurance practice for advisors who build complete client plans.',
  },
]

export const CIRO_COURSES: CiroCourse[] = [
  {
    slug: 'canadian-investment-and-securities-essentials',
    name: 'Canadian Investment and Securities Essentials',
    program: 'Retail Banking',
    hours: 140,
    ceCredits: 20,
    summary: 'The foundation course for a career in Canadian investments: products, markets, analysis, portfolios and client service.',
    about: [
      'A broad grounding in how the Canadian investment industry works, from capital markets and regulation to the products advisors recommend every day.',
      'You work through fixed income, equities, derivatives, mutual funds, ETFs and alternative investments, then learn to analyze companies and build portfolios around a client’s goals.',
    ],
    learn: [
      'How the Canadian securities industry and its regulators are structured',
      'How economic and monetary policy move markets and investment returns',
      'How to read corporate financial statements and analyze a company, industry and market',
      'How fixed income, equities, derivatives, mutual funds, ETFs and structured products work',
      'The portfolio management process and asset allocation',
      'Taxation, fee-based accounts, Client Focused Reforms and standards of conduct',
    ],
    modules: [
      { title: 'The Canadian investment marketplace', topics: ['Structure of the securities industry', 'How capital markets function', 'The regulatory environment'] },
      { title: 'Economic forces and policy', topics: ['Core economic principles for investors', 'Economic and monetary policy'] },
      { title: 'Investment products and trading', topics: ['Fixed-income features and types', 'Pricing and trading fixed income', 'Common and preferred equity', 'Equity transactions', 'Derivatives in investment strategy'] },
      { title: 'Corporate structure and capital formation', topics: ['Corporations and financial statements', 'Security financing and market listings'] },
      { title: 'Investment and company analysis', topics: ['Fundamental and technical analysis', 'Company analysis'] },
      { title: 'Portfolio construction and management', topics: ['The portfolio approach', 'The portfolio management process'] },
      { title: 'Managed and structured products', topics: ['Mutual fund structure and regulation', 'Mutual fund types', 'Exchange-traded funds', 'Alternative investments and strategies', 'Other managed products', 'Structured products'] },
      { title: 'Advising investment clients', topics: ['Canadian taxation in investment planning', 'Fee-based accounts', 'Retail client relationships', 'Institutional clients'] },
    ],
    audience: [
      'People starting a career in Canadian financial services',
      'Future investment advisors and investment representatives',
      'Candidates for a mutual funds or exempt market licence',
      'Bank and trust company officers and financial planners',
      'Active investors who manage their own portfolios',
    ],
  },
  {
    slug: 'personal-financial-services',
    name: 'Personal Financial Services',
    program: 'Retail Banking',
    hours: 75,
    ceCredits: 20,
    summary: 'Client communication, needs-based advice and ethical practice for front-line financial services professionals.',
    about: [
      'Built for advisors who meet clients every day. The course focuses on understanding each client’s situation and recommending products that fit their goals, needs and risk tolerance.',
      'You practise client interviews, profiling and needs-based recommendations, and learn the ethical and regulatory rules that apply to every conversation.',
    ],
    learn: [
      'How to open, run and grow long-term client relationships',
      'How to profile a client and read personal financial statements',
      'Needs-based selling and how to grow a book through referrals',
      'Ethics, Know Your Client rules and how to spot unusual activity',
    ],
    modules: [
      { title: 'Communication for relationship building', topics: ['Establishing client relationships', 'Effective client communication', 'Client interviews', 'Working with diverse clients', 'Internal professional relationships', 'Evaluating performance'] },
      { title: 'Fundamentals of financial assessment', topics: ['Economic factors in financial services', 'Personal financial statements', 'Financial mathematics'] },
      { title: 'Client loyalty through needs fulfilment', topics: ['Delivering value', 'Needs-based sales', 'Additional solutions for client goals', 'Growing through referrals'] },
      { title: 'Ethics and risk management', topics: ['Ethics in financial services', 'Why ethics matter to the organization', 'Client ethical dilemmas', 'Know Your Client', 'Unusual business activity', 'Regulatory frameworks'] },
    ],
    audience: ['Financial services professionals', 'Bank advisors and client service representatives'],
  },
  {
    slug: 'advanced-financial-planning-strategies',
    name: 'Advanced Financial Planning Strategies',
    program: 'Retail Banking',
    hours: 110,
    ceCredits: 20,
    summary: 'Integrated planning across investments, tax, retirement, insurance and estates for clients with complex needs.',
    about: [
      'Takes you from foundational planning to advice for clients with more complex situations. Each topic is applied to real client cases.',
      'You learn how life events such as marriage, divorce, career change, retirement or an inheritance change a client’s plan, and how to adjust it.',
    ],
    learn: [
      'The six-step financial planning process',
      'Savings strategies built on net worth and cash flow analysis',
      'Asset allocation and risk management for investment recommendations',
      'Retirement income needs and whether resources will meet them',
      'Estate planning for individuals, families and small business owners',
      'How family law matters affect the estate plan',
    ],
    modules: [
      { title: 'The personal financial planning process in Canada' },
      { title: 'Net worth, cash management and debt planning' },
      { title: 'Financial planning and mortgages' },
      { title: 'Investment management' },
      { title: 'Tax planning, registered and trust accounts' },
      { title: 'Retirement planning, RRSPs and retirement income products' },
      { title: 'Life insurance products, contracts and taxation' },
      { title: 'Insurance to protect income and savings, and general insurance' },
      { title: 'Business law and financial planning for small business' },
      { title: 'Family law, trusts and powers of attorney' },
      { title: 'Passing on the estate' },
    ],
    audience: [
      'Advisors with industry experience who want to deepen their planning skills',
      'Candidates working toward a financial planning designation',
    ],
  },
  {
    slug: 'professional-financial-planning-certification',
    name: 'Professional Financial Planning Certification',
    program: 'Retail Banking',
    hours: 50,
    ceCredits: 20,
    summary: 'Exam preparation that tests how you apply planning knowledge and judgment to real client situations.',
    about: [
      'Builds the planning knowledge expected of experienced financial planners.',
      'The course covers each competency area tested and finishes with a final exam built around complex client scenarios.',
    ],
    learn: [
      'Professional conduct and regulatory compliance',
      'Client relationships and practice management',
      'Asset and liability management',
      'Risk management, insurance, investment, tax, retirement and estate planning',
    ],
    modules: [
      { title: 'Professional conduct and regulatory compliance' },
      { title: 'Client relationship and practice management' },
      { title: 'Asset and liability management' },
      { title: 'Risk management and insurance' },
      { title: 'Investment planning' },
      { title: 'Tax planning' },
      { title: 'Retirement planning' },
      { title: 'Estate planning' },
      { title: 'Final exam' },
    ],
    audience: [
      'Learners who have completed an approved education pathway',
      'Practising financial planners and people building a planning career',
    ],
  },
  {
    slug: 'consumer-lending-and-mortgage-planning',
    name: 'Consumer Lending and Mortgage Planning',
    program: 'Retail Banking',
    hours: 40,
    ceCredits: 20,
    summary: 'Consumer credit, residential mortgages and specialized mortgage advice, from application to funding.',
    about: [
      'Covers consumer credit and both conventional and advanced mortgage products in depth, so you can answer detailed client questions with confidence.',
      'The final module deals with specialized cases: rental and rural properties, construction financing and mortgages for new residents.',
    ],
    learn: [
      'How to prepare for and run a credit interview',
      'How to investigate and evaluate credit',
      'How to match traditional and advanced mortgage products to client needs',
      'The legal and risk side of mortgage documentation and funding',
    ],
    modules: [
      { title: 'Fundamentals of consumer credit', topics: ['Overview of consumer credit', 'Applications and client interviews', 'Credit evaluation and risk', 'Borrowing costs and repayment', 'Structuring credit solutions', 'Regulation and compliance'] },
      { title: 'Residential mortgage planning', topics: ['Mortgage fundamentals and ownership', 'Application procedures', 'Mortgage credit evaluation', 'Designing mortgage solutions', 'Funding and documentation', 'Legal and risk management'] },
      { title: 'Specialized mortgage advice', topics: ['Portable and assumable mortgages', 'Home equity financing', 'Rental and investment property', 'Agricultural and rural property', 'Construction and development financing', 'Mortgages for new residents'] },
    ],
    audience: ['Financial planners and mortgage specialists', 'Account and lending managers', 'Mortgage brokers, small business bankers and realtors'],
  },
  {
    slug: 'strategic-business-development-in-banking',
    name: 'Strategic Business Development in Banking',
    program: 'Retail Banking',
    hours: 30,
    ceCredits: 20,
    summary: 'Find growth in your branch or department and leave with a business plan you can put to work.',
    about: [
      'You assess how your branch or department operates, find the openings for growth and build marketing and sales approaches to act on them.',
      'The course ends with a complete business plan for your own unit.',
    ],
    learn: [
      'How to plan with an entrepreneurial, analytical mindset',
      'How to set strategy for product, price, distribution and promotion',
      'How targeting different customer segments affects profitability',
      'How to track performance and review the plan',
    ],
    modules: [
      { title: 'Foundations of business growth and marketing', topics: ['Principles of business marketing', 'The marketing environment', 'A business growth framework'] },
      { title: 'Market and competitive assessment', topics: ['Competitive dynamics', 'Target market strategy', 'Marketing intelligence'] },
      { title: 'Strategic marketing and expansion', topics: ['Product, price and distribution strategy', 'Integrated promotion', 'Relationship and internal marketing', 'Marketing planning'] },
      { title: 'Tools for execution', topics: ['Customer buying behaviour', 'Sales excellence', 'Planning, accountability and resources', 'Performance tracking and review'] },
    ],
    audience: ['Bank managers and unit managers', 'Team leaders, account managers and banking specialists'],
  },
  {
    slug: 'organizational-leadership-and-team-dynamics',
    name: 'Organizational Leadership and Team Dynamics',
    program: 'Retail Banking',
    hours: 35,
    ceCredits: 20,
    summary: 'Coaching, motivation and performance management for leaders of teams in financial services.',
    about: [
      'Helps managers in financial services lead through coaching, motivation and clear performance expectations.',
      'Covers workforce planning, hiring, engagement and leading change as banking organizations evolve.',
    ],
    learn: [
      'Leadership practices that lift branch and unit performance',
      'How to hire, develop and keep good people',
      'How to motivate teams and hold them accountable',
      'How to lead change and shape team culture',
    ],
    modules: [
      { title: 'People as a competitive advantage in financial services' },
      { title: 'Strategic workforce planning' },
      { title: 'Role architecture and job structure' },
      { title: 'Talent acquisition and selection' },
      { title: 'Employee engagement and motivation' },
      { title: 'Talent development and continuous learning' },
      { title: 'Performance and accountability' },
      { title: 'Leadership approaches and team effectiveness' },
      { title: 'Change leadership and organizational culture' },
    ],
    audience: ['Branch, unit and specialist managers', 'Bankers moving into management'],
  },
  {
    slug: 'strategic-financial-planning-program',
    name: 'Strategic Financial Planning Program',
    program: 'Financial Planning and Insurance',
    hours: 50,
    ceCredits: 20,
    summary: 'Competency-based planning that pulls tax, investments, retirement, insurance and estates into one recommendation.',
    about: [
      'Develops the competencies expected of professional planners and applies them to personal and business client scenarios.',
      'Through case analysis you learn to evaluate client needs, assess risk and recommend integrated solutions.',
    ],
    learn: [
      'The principles and scope of strategic financial planning',
      'How to apply a competency-based planning framework in practice',
      'How to evaluate personal and business income sources',
      'How to build integrated recommendations for individuals and business owners',
    ],
    modules: [
      { title: 'Foundations of strategic financial planning' },
      { title: 'A competency-based planning framework' },
      { title: 'Planning knowledge review and analysis' },
      { title: 'Sources of income' },
      { title: 'Investment and wealth management' },
      { title: 'Retirement, insurance and estate planning' },
      { title: 'Tax and business financial planning' },
      { title: 'Applied case studies' },
    ],
    audience: ['Financial advisors and planners building advanced planning skills'],
  },
  {
    slug: 'comprehensive-financial-planning-enhancement',
    name: 'Comprehensive Financial Planning Enhancement',
    program: 'Financial Planning and Insurance',
    hours: 70,
    ceCredits: 20,
    summary: 'In-depth planning practice, contract and family law, mortgages and insurance strategy toward a professional designation.',
    about: [
      'Builds the planning knowledge needed to pursue a recognized professional designation.',
      'Covers planning for specific client groups, risk and insurance strategy, and the legal issues that affect families and businesses.',
    ],
    learn: [
      'How professional planning frameworks are structured and applied',
      'Behavioural finance and how it shapes client decisions',
      'Legal issues in business and family relationships',
      'How insurance is used to manage and transfer risk',
    ],
    modules: [
      { title: 'The financial planning framework' },
      { title: 'Professional financial planning practice' },
      { title: 'Behavioural finance in wealth management' },
      { title: 'Core principles of contract law' },
      { title: 'Business structures and regulation' },
      { title: 'Family law in financial planning' },
      { title: 'Residential mortgage planning' },
      { title: 'Risk management and life insurance strategy' },
      { title: 'Life insurance products, design and tax' },
      { title: 'Disability insurance' },
      { title: 'Supplementary insurance solutions' },
      { title: 'Cross-border planning for snowbirds' },
    ],
    audience: ['Aspiring financial planners and advisors', 'Wealth management, banking and investment professionals'],
  },
  {
    slug: 'advanced-legal-estate-and-tax-advisory-aleta',
    name: 'Advanced Legal, Estate & Tax Advisory (ALETA)',
    program: 'Financial Planning and Insurance',
    hours: 70,
    ceCredits: 20,
    summary: 'The legal, tax and estate rules behind sound planning, including corporate tax and U.S. tax for Canadians.',
    about: [
      'A focused course on the legal and tax principles that drive financial and estate planning.',
      'Covers insurance, family and estate law, business law, personal and corporate tax, U.S. tax for Canadian residents and registered plans.',
    ],
    learn: [
      'The legal frameworks behind contracts, business structures and ownership',
      'Wills, trusts, beneficiary designations and succession',
      'Tax on income, investments, business ownership and estate transfers',
      'How to align estate and tax strategy with retirement, insurance and investments',
    ],
    modules: [
      { title: 'Insurance planning and risk management' },
      { title: 'Family legal matters and estate structuring' },
      { title: 'Commercial and business law' },
      { title: 'Personal income tax strategies' },
      { title: 'Corporate taxation and planning' },
      { title: 'Cross-border taxation for Canadian residents' },
      { title: 'Retirement and wealth transfer planning' },
    ],
    audience: ['Planners and advisors who need advanced legal, estate and tax knowledge'],
  },
  {
    slug: 'foundations-of-lending-retirement-and-insurance',
    name: 'Foundations of Lending, Retirement & Insurance',
    program: 'Financial Planning and Insurance',
    hours: 40,
    ceCredits: 20,
    summary: 'Credit, mortgages, insurance, government benefits and retirement plans in one foundation course.',
    about: [
      'An overview of personal lending, insurance, legal basics and retirement planning in a financial services setting.',
      'Starts with credit principles and mortgages, then moves through insurance, government benefits and every common retirement vehicle.',
    ],
    learn: [
      'Credit principles, mortgages, specialized loans and credit administration',
      'Life, disability and general insurance as risk management tools',
      'Legal basics that affect families, businesses and lending',
      'Government benefits, RRSPs, TFSAs, pensions and locked-in plans',
    ],
    modules: [
      { title: 'Introduction to credit' },
      { title: 'Residential mortgages and specialized lending' },
      { title: 'Credit approval, disbursement and recovery' },
      { title: 'Personal life and disability protection' },
      { title: 'Property, casualty and general insurance' },
      { title: 'Legal foundations for families and businesses' },
      { title: 'Public sector income and benefit programs' },
      { title: 'RRSPs and TFSAs' },
      { title: 'Employer pension plans' },
      { title: 'Other employer-sponsored retirement plans' },
      { title: 'Locked-in and post-retirement income' },
    ],
    audience: ['Financial advisors, planners and wealth professionals', 'Banking and lending professionals', 'Insurance advisors and agents'],
  },
  {
    slug: 'mutual-fund-strategy-and-client-advisory-program',
    name: 'Mutual Fund Strategy & Client Advisory Program',
    program: 'Financial Planning and Insurance',
    hours: 50,
    ceCredits: 20,
    summary: 'Planning, tax, retirement and practice management skills for mutual fund representatives.',
    about: [
      'For investment professionals who want deeper planning skills and stronger client relationships.',
      'A modular program covering client discovery, tax, retirement, estates, investment management and running a compliant practice.',
    ],
    learn: [
      'How to run client discovery that supports personal advice',
      'Tax planning that improves investment and retirement outcomes',
      'Retirement and estate strategies for long-term goals',
      'Practice management for mutual fund representatives',
    ],
    modules: [
      { title: 'Client profiling and financial discovery' },
      { title: 'Taxation and financial planning strategies' },
      { title: 'Retirement planning fundamentals' },
      { title: 'Estate and wealth transfer planning' },
      { title: 'Investment management fundamentals' },
      { title: 'Retirement income and products' },
      { title: 'Practice management for mutual fund advisors' },
    ],
    audience: ['Financial advisors and personal financial planners', 'Banking and lending professionals'],
  },
  {
    slug: 'ethical-standards-in-insurance-practice',
    name: 'Ethical Standards in Insurance Practice',
    program: 'Financial Planning and Insurance',
    hours: 40,
    ceCredits: 20,
    summary: 'The bridging course for licensed insurance professionals moving between Quebec and other provinces.',
    about: [
      'A mandatory bridging course for people licensed to sell life or accident and sickness insurance who want to practise in Quebec, and for Quebec-licensed professionals moving to another province.',
      'Compares the Common Law and Civil Code systems and the rules each sets for insurance professionals.',
    ],
    learn: [
      'The ethical values and professional standards in insurance practice',
      'How Common Law and Civil Code shape duties and liabilities',
      'How to work through conflicts of interest, disclosure and fair treatment',
      'The rules that govern insurance professionals in each jurisdiction',
    ],
    modules: [
      { title: 'Ethical and professional practice, Common Law', topics: ['Insurance and annuity contract law', 'Life insurance agent regulation'] },
      { title: 'Ethical and professional practice, Civil Code', topics: ['Insurance of persons', 'Insurance and annuity contracts', 'Insurance representative regulation'] },
    ],
    audience: ['Licensed insurance professionals and practitioners', 'Compliance, legal and regulatory staff in insurance', 'Candidates pursuing licensing or continuing education'],
  },
  {
    slug: 'strategic-retirement-savings',
    name: 'Strategic Retirement Savings',
    program: 'Financial Planning and Insurance',
    hours: 50,
    ceCredits: 20,
    summary: 'RRSPs, RRIFs, TFSAs, pensions, CPP and OAS, and how to turn savings into income that lasts.',
    about: [
      'Practical retirement savings and income planning for Canadian clients.',
      'Covers registered plans, employer pensions and government benefits, then shows how to design income that holds up through retirement.',
    ],
    learn: [
      'Core principles of retirement planning',
      'How registered savings and income products work',
      'How pensions, CPP and OAS fit into retirement income',
      'How to design sustainable withdrawal strategies',
    ],
    modules: [
      { title: 'Retirement planning principles' },
      { title: 'Registered Retirement Savings Plans' },
      { title: 'Registered Retirement Income Funds' },
      { title: 'Tax-Free Savings Accounts' },
      { title: 'Defined benefit and defined contribution pensions' },
      { title: 'Canada Pension Plan and Old Age Security' },
      { title: 'Strategies for accumulating savings' },
      { title: 'Designing sustainable retirement income' },
    ],
    audience: ['Advisors and planners who work with retirement clients'],
  },
  {
    slug: 'investment-and-portfolio-planning',
    name: 'Investment and Portfolio Planning',
    program: 'Financial Planning and Insurance',
    hours: 50,
    ceCredits: 20,
    summary: 'Economics, asset classes, regulation and risk-return for advisors building client portfolios.',
    about: [
      'An introduction to the economics, products and rules behind investment planning.',
      'Shows how risk, return and diversification shape portfolio decisions in real client situations.',
    ],
    learn: [
      'How micro, macro and economic indicators affect investment planning',
      'Securities and mutual fund regulation',
      'Investment objectives, constraints and risk-return',
      'Asset classes, allocation, account types and trading methods',
    ],
    modules: [
      { title: 'Economic concepts in financial planning' },
      { title: 'Investment planning principles and regulation' },
      { title: 'Objectives, constraints and risk-return' },
      { title: 'Asset classes and asset allocation' },
      { title: 'Investment structures and collective vehicles' },
      { title: 'Accounts, styles and trading methods' },
    ],
    audience: ['Professionals moving into investment advice'],
  },
]
