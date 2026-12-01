// Open roles for the Careers page, ported from qacademy-careers/roles.js.
export type Role = { id: string; title: string; team: string; location: string; country: string; mode: string; type: string; experience: string; posted: string; summary: string; about: string; do: string[]; bring: string[]; nice?: string[] }

/* Open roles. Source: Q Academy rows of the "International_Open Positions" hiring sheet (status Open),
   with details from each role's job description. Replace with the ATS feed when one is connected.
   Every field below is read by both pages, so keep the shape. */
export const QA_TEAMS: Record<string, { name: string; icon: string }> = {
  leadership: { name: "Leadership", icon: "ph-compass" },
  employer:   { name: "Employer Partnerships", icon: "ph-handshake" },
  funding:    { name: "Government and Funding", icon: "ph-bank" },
  programs:   { name: "Training Programs", icon: "ph-graduation-cap" },
  operations: { name: "Sales Operations", icon: "ph-chart-line-up" }
};

export const QA_ROLES: Role[] = [
  {
    id: "director-product-delivery",
    title: "Director, Product and Delivery",
    team: "leadership", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "Senior leadership", posted: "2026-11-26",
    summary: "Own every Q Academy program as a product, from design to delivery to the job a graduate gets at the end.",
    about: "You will treat each program as a product you own end to end: how it is prepared and designed, how it is delivered, and what it leads to. You are accountable for quality, for the certifications each program needs, and for making sure learners find work when they finish. For Q Academy, you report directly to the Director, Canadian Colleges and LGV. The same role also covers programs at Eton College, Taylor Pro Academic and Multihexa, where you report to the General Manager.",
    do: [
      "Own each program end to end, from preparation and design through to delivery",
      "Hold the quality bar for every program offered",
      "Manage any certification a program requires",
      "Make sure learners move into employment once they complete their program",
      "Track market demand and outcomes so every program stays in demand",
      "Lead the academic growth, admissions and compliance team that supports delivery"
    ],
    bring: [
      "Senior experience owning education or training programs as products, from design to outcomes",
      "A track record improving program quality, completion and graduate employment",
      "Experience managing program certification and accreditation requirements",
      "Comfort reporting to senior leadership across more than one institution"
    ],
    nice: ["Experience in Canadian private post-secondary or workforce training", "Employer relationships that help graduates find work"]
  },
  {
    id: "vp-workforce-development",
    title: "VP, Workforce Development and Partnerships, Canada",
    team: "leadership", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "8 to 12 years", posted: "2026-11-19",
    summary: "Own Q Academy's full Canadian revenue: employer accounts, government funding and the programs that serve both.",
    about: "This is a revenue leadership role, not program management. Reporting to the CEO, you will build the commercial team, set pipeline discipline, run the funding strategy and report progress every week. You believe revenue comes before headcount, and that grants add to commercial revenue rather than replace it.",
    do: [
      "Own the consolidated revenue target across employer, government and program channels, with monthly milestones",
      "Keep a qualified pipeline of at least 3x the quarterly target, with the CRM as the single source of truth",
      "Close multi-year employer training partnerships in BC's priority sectors: technology, healthcare, skilled trades, financial services and logistics",
      "Pursue provincial, federal and municipal workforce funding such as WorkBC and ESDC programs",
      "Hire the commercial team in step with revenue milestones, and make sure nothing is sold that delivery cannot confirm",
      "Send the CEO a weekly dashboard covering pipeline, revenue, accounts, funding, hiring and risks"
    ],
    bring: [
      "8 to 12 years in workforce development, corporate training or economic development in Canada",
      "At least 3 years in a VP, Director or equivalent role that owned revenue",
      "Hands-on experience with BC or federal workforce funding programs (WorkBC, SWIS, ESDC)",
      "Experience running a CRM-driven pipeline with weekly CEO or Board reporting",
      "A bachelor's degree in business, commerce, public policy, education or a related field"
    ],
    nice: ["MBA, CPHR or an economic development designation", "Experience writing government RFPs and funding applications"]
  },
  {
    id: "director-employer-partnerships",
    title: "Director, Employer Partnerships and Training Solutions",
    team: "leadership", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "6 to 10 years", posted: "2026-11-19",
    summary: "Turn employer conversations into signed training cohorts, and lead the team that does the same.",
    about: "You will win new employer accounts across eight training verticals: AI, IT, Workplace Training, Aviation, Hospitality, Trucking, Leadership and Compliance. You will also grow the accounts we already have. Success is measured in closed cohorts, deal size and repeat business, not activity.",
    do: [
      "Set weekly meeting, proposal and cohort targets for yourself and each employer partnerships manager",
      "Make sure every qualified meeting gets a tailored proposal within 5 business days",
      "Personally close the largest and most complex employer accounts",
      "Build a portfolio of 10 to 15 key accounts, each with a written account plan",
      "Own the renewal calendar and aim for at least 70% of accounts renewing",
      "Coach each team member through weekly one-on-one pipeline reviews"
    ],
    bring: [
      "6 to 10 years in B2B sales or business development, ideally corporate training, staffing or workforce solutions",
      "At least 3 years managing a team with individual targets",
      "A track record closing multi-cohort or multi-year employer training agreements in Canada",
      "Comfort running your own and your team's pipeline in a CRM",
      "A bachelor's degree in business, commerce, HR, education or a related field"
    ],
    nice: ["Experience selling several service lines at once", "Training in corporate L&D or adult education"]
  },
  {
    id: "manager-employer-training-grants",
    title: "Manager, Employer Training Grants",
    team: "funding", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "3 to 6 years", posted: "2026-11-19",
    summary: "Help employers cut their training costs through the BC Employer Training Grant, without promising what is not yet approved.",
    about: "You are the team's expert on the BC Employer Training Grant (ETG) and similar provincial programs. You check which deals qualify, prepare and submit the applications, track approvals and make sure funded cohorts start on time with full paperwork. Done well, this helps us close deals faster and protects our standing with funders.",
    do: [
      "Check grant eligibility in writing against a clear checklist before an employer hears any outcome",
      "Support 8 to 12 applications a quarter, each completed within 5 business days of receiving the paperwork",
      "Aim for an approval rate of 85% or more, and learn from every rejection",
      "Coordinate cohort starts within 2 business days of approval, inside the funded training window",
      "Keep every grant file audit-ready and submit final claims on time",
      "Give the sales team approved wording so no one over-promises on grants"
    ],
    bring: [
      "3 to 6 years in grant administration, government programs or workforce funding in BC",
      "Hands-on experience with BC ETG or the Canada-BC Job Grant, from application through final claim",
      "Experience working alongside a B2B sales team",
      "Strong documentation habits and full ownership of deadlines",
      "A diploma or bachelor's degree in business, public policy, commerce or a related field"
    ],
    nice: ["Formal training in grant writing or funding compliance"]
  },
  {
    id: "manager-government-proposals-rfps",
    title: "Manager, Government Proposals and RFPs",
    team: "funding", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "4 to 8 years", posted: "2026-11-19",
    summary: "Find the right public tenders, decide which ones to pursue, and write proposals that score.",
    about: "You will own each government opportunity from start to finish. That means watching procurement portals, making a written Go or No-Go call, building the submission calendar, writing the narrative, costing the budget and submitting a complete, compliant response on time. You will write every proposal Q Academy submits through public procurement.",
    do: [
      "Check BC Bid, MERX, CanadaBuys, WorkBC and ESDC portals every day",
      "Write a Go or No-Go recommendation within 48 hours of an opportunity being posted",
      "Write proposal narratives structured around the evaluation criteria",
      "Build funder-compliant budgets with clear cost assumptions",
      "Coordinate partner documents, insurance certificates and compliance checklists",
      "Request a debrief on every loss and aim for a win rate of 40% or more"
    ],
    bring: [
      "4 to 8 years in government proposal writing, public procurement or grant writing",
      "A personal track record of competitive government RFP submissions",
      "Active accounts and alerts on BC Bid, MERX or CanadaBuys",
      "Experience building budgets in funder formats, including indirect costs and HST/GST",
      "A bachelor's degree in public policy, business, communications, English or a related field"
    ],
    nice: ["Training in public administration, project management or grant writing", "Direct government contract experience in BC"]
  },
  {
    id: "manager-ai-digital-programs",
    title: "Manager, AI and Digital Workforce Programs",
    team: "programs", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "5 to 8 years", posted: "2026-11-19",
    summary: "Own the AI, IT, cloud and cybersecurity training catalogue, so what we sell is current, well taught and profitable.",
    about: "You will be the product owner for our digital skills programs. You will find out which skills BC employers actually need, design or source programs to meet that need, build a bench of credentialed instructors, track completion and satisfaction, and protect margins.",
    do: [
      "Launch at least 2 new or revised programs each quarter, each backed by a business case and an employer pilot",
      "Give the sales team a one-page sheet for every program in the catalogue",
      "Review AI, cloud and cybersecurity content every 6 months",
      "Keep at least two qualified instructors for every program, and observe each new instructor's first cohort",
      "Hold completion at 80% or more and employer satisfaction at 4.2 out of 5 or more",
      "Model margins and aim for 40% or more across the catalogue"
    ],
    bring: [
      "5 to 8 years in digital skills training, instructional design or edtech product management, in a commercial setting",
      "At least one industry certification in AI/ML, cybersecurity, cloud or digital project management",
      "Experience recruiting and assessing technical instructors",
      "Experience pricing training for employer (B2B) buyers",
      "A bachelor's degree in computer science, IT, business technology, education or a related field"
    ],
    nice: ["Hands-on experience with an LMS such as Canvas, Moodle, TalentLMS or Docebo", "Graduate study in educational technology or learning design"]
  },
  {
    id: "manager-workplace-compliance-programs",
    title: "Manager, Workplace Skills and Compliance Programs",
    team: "programs", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "5 to 8 years", posted: "2026-11-19",
    summary: "Make sure every first aid, WHMIS, forklift and safety course we sell is certified correctly, delivered well and renewed.",
    about: "You will own the product and the regulatory side of our compliance training. That covers first aid, WHMIS, forklift, occupational health and safety, transport compliance, harassment prevention and privacy. You will know the rules behind each program, the quality of each delivery partner, and the renewal cycle that brings employers back.",
    do: [
      "Keep a regulatory fact sheet and approved certification wording for every program",
      "Track WorkSafeBC, Transport Canada, BC Human Rights Code and privacy regulator updates, and brief the team within 5 business days",
      "Keep at least two certified delivery partners per program and observe each one at least once a year",
      "Build cost models and aim for a 35% margin across the compliance portfolio",
      "Set up recertification reminders in the CRM at 90 and 60 days",
      "Aim for at least 75% of employers returning for their next cycle"
    ],
    bring: [
      "5 to 8 years managing OHS or compliance training programs in BC",
      "Working knowledge of the WorkSafeBC OHS Regulation, WHMIS 2015 and at least two other compliance frameworks",
      "Experience managing external delivery partners for regulated training",
      "Experience explaining compliance rules to sales teams in plain language",
      "A diploma or bachelor's degree in OHS, business, adult education, HR or a related field"
    ],
    nice: ["A CRSP, NCSO or similar OHS designation"]
  },
  {
    id: "sales-operations-crm-manager",
    title: "Sales Operations and CRM Manager",
    team: "operations", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "4 to 7 years", posted: "2026-11-19",
    summary: "Run the CRM as the single source of truth, and tell the VP what the numbers mean every Monday.",
    about: "Every commercial role at Q Academy depends on you. You will own data quality, pipeline stages, conversion tracking and the forecast. You will build reports that answer commercial questions, and you will keep the team keeping its records up to date without souring the relationship.",
    do: [
      "Keep at least 92% of CRM records complete, with a weekly audit for duplicates and stale deals",
      "Deliver the weekly revenue and pipeline report every Monday, with a written commentary",
      "Check every week that each deal sits in the right stage and has a follow-up date",
      "Report each person's meeting-to-proposal and proposal-to-close rates every two weeks",
      "Build a weighted 90-day forecast that lands within 15% of actual results"
    ],
    bring: [
      "4 to 7 years in sales operations, CRM administration or revenue operations, supporting 5 or more sellers",
      "An active Salesforce Administrator, HubSpot Operations or equivalent certification",
      "Experience building VP-level dashboards directly from CRM data",
      "Experience building weighted pipeline forecasts and tracking their accuracy",
      "A bachelor's degree in business, commerce, data analytics, information systems or a related field"
    ],
    nice: ["Tableau, Power BI or Google Data Analytics training"]
  },
  {
    id: "employer-partnerships-manager-bc",
    title: "Employer Partnerships Manager, British Columbia and College Programs",
    team: "employer", location: "Vancouver, BC", country: "Canada", mode: "Field-based", type: "Full-time",
    experience: "4 to 7 years", posted: "2026-11-19",
    summary: "Win BC employer training deals and coordinate delivery through our four partner colleges.",
    about: "You will find and close employer training accounts across BC, then manage delivery through our four college partners: Eton College, Taylor Pro College, Extreme Pro and Multihexa Vancouver. Verticals include aviation, hospitality, business, trucking, transport, IT, workplace skills and compliance. Your job continues after the contract is signed: you own the handoff, the delivery relationship and the next cohort.",
    do: [
      "Hold at least 6 qualified meetings a week with decision-makers",
      "Send a proposal within 5 business days that names the delivering college and any grant pathway",
      "Send the college a full delivery brief within 2 business days of signing",
      "Check in with the employer and the college halfway through each cohort",
      "Aim for at least 70% of employers booking a second cohort within 12 months"
    ],
    bring: [
      "4 to 7 years in quota-carrying B2B sales, employer partnerships or corporate training",
      "A track record closing employer training accounts",
      "Experience coordinating delivery through a third-party college or training partner",
      "Comfort keeping your pipeline up to date in a CRM every day",
      "A bachelor's degree in business, commerce, hospitality, HR or a related field"
    ],
    nice: ["Knowledge of BC ETG, the Canada-BC Job Grant or WorkBC", "Familiarity with BC's private post-secondary sector"]
  },
  {
    id: "employer-partnerships-manager-western-canada",
    title: "Employer Partnerships Manager, Western Canada",
    team: "employer", location: "Calgary, AB", country: "Canada", mode: "Field-based", type: "Full-time",
    experience: "5 to 8 years", posted: "2026-11-19",
    summary: "Open a new market for Q Academy across Alberta and the Prairies, starting from zero.",
    about: "There is no existing pipeline or brand in this market yet. You will map employers in energy, logistics, construction, warehousing and digital skills, build relationships with the people who buy training, and turn those relationships into signed cohorts. You will qualify every opportunity before you travel for it.",
    do: [
      "Hold 8 to 10 qualified employer conversations a week, in person and by video",
      "Confirm a grant window is open before it appears in any proposal",
      "Join at least 3 Alberta employer associations within your first 90 days",
      "Build regional referral partners, and grow inbound to 25% of conversations within 12 months",
      "Track revenue per travel day and review travel decisions with your Director"
    ],
    bring: [
      "5 to 8 years in B2B sales, employer partnerships or corporate training, with a record of building a new territory",
      "Experience in Alberta's employer market",
      "Experience with the Canada-Alberta Job Grant or Canada Job Grant",
      "Discipline to keep your CRM up to date while working remotely",
      "A bachelor's degree in business, commerce, HR, energy management or a related field"
    ],
    nice: ["CPHR, P.Eng or a similar sector credential", "Knowledge of the Alberta OHS Act and Energy Safety Canada frameworks"]
  },
  {
    id: "employer-partnerships-manager-national-accounts",
    title: "Employer Partnerships Manager, National Accounts",
    team: "employer", location: "Toronto, ON", country: "Canada", mode: "Field-based", type: "Full-time",
    experience: "7 to 10 years", posted: "2026-11-19",
    summary: "Build multi-year training partnerships with national employers and associations, and grow our presence in Ontario.",
    about: "You will sell to large Canadian employers, where a single relationship can mean multi-year, multi-location work. You will work with VP HR and Chief People Officer sponsors and write proposals that tie our delivery to their business outcomes. At the same time, you will build our Ontario base through the Canada-Ontario Job Grant and the broader public sector.",
    do: [
      "Keep 8 to 12 national enterprise accounts actively moving forward",
      "Reach an executive sponsor within your first 3 meetings at every target account",
      "Personally write enterprise proposals with a national delivery model and ROI case",
      "Sign at least 2 formal partnerships with workforce associations in your first 12 months",
      "Build and maintain Q Academy's national pricing framework"
    ],
    bring: [
      "7 to 10 years in enterprise B2B sales, national accounts or corporate L&D, on deals over $50,000",
      "A track record closing national or enterprise training contracts",
      "Executive relationships at large Canadian employers",
      "Knowledge of the Ontario market, including COJG and the Skills Development Fund",
      "A bachelor's degree in business, commerce, HR or a related field"
    ],
    nice: ["MBA or equivalent", "CPHR or CSTD designation"]
  },
  {
    id: "account-manager-employer-cohorts",
    title: "Account Manager, Employer Cohorts and Renewals",
    team: "employer", location: "Vancouver, BC", country: "Canada", mode: "On-site", type: "Full-time",
    experience: "4 to 7 years", posted: "2026-11-19",
    summary: "Look after employers from the first signed contract onward, so they come back for a second cohort and a third.",
    about: "Your work starts when a contract is signed. You will coordinate delivery with our college partners, review satisfaction after each cohort, lead renewal conversations, and spot the next training need before the employer starts shopping around.",
    do: [
      "Aim for at least 78% of employers buying a second cohort within 12 months",
      "Survey every cohort and call any employer who rates an item below 4.0 within 48 hours",
      "Hold a post-delivery review within 10 business days of each cohort finishing",
      "Look for upsell and cross-sell opportunities across all four partner colleges",
      "Invoice within 3 business days of completion and follow up on payment"
    ],
    bring: [
      "4 to 7 years in B2B account management or customer success with a renewal target",
      "A renewal rate of 75% or more across 20 or more accounts",
      "Experience coordinating delivery through a third-party provider",
      "Daily CRM habits covering account health, renewals and invoices",
      "A bachelor's degree in business, commerce, HR or a related field"
    ],
    nice: ["Knowledge of BC's employer training landscape and our college partners"]
  }
];
