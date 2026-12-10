# Change list status (6 December 2026)

Status of each item in "Q Academy Website: Change List", plus the tech team's notes, on
qacademy-redesign.vercel.app and branch `feedback-dec-06` (pull request into `staging`).

## Done on the site

| # | Item | What changed |
|---|---|---|
| 1 | CIRO credit format | Badge "CIRO CE accredited · 20 PD credits" on the 15 accredited courses. Each course page has a credit box: Investment Dealer (CIRO-ID) and Mutual Fund Dealer (CIRO-MFD, CERTS) lines, Cycle 11 (2026–2027), hours of instruction. Course IDs appear once added to `CIRO_COURSE_IDS` in `src/data/ciro.ts`. |
| 2, 3, 5 | No "approved", no logo, no count | None on the site. The QC script now fails on "CIRO-approved", "approved by CIRO" or "national regulatory". |
| 4 | CIRO titles | "Professional Financial Planning Certification" and "Strategic Financial Planning Program", with "Q Academy course certificate; not a professional designation" under any title containing "Certification". Old addresses redirect. |
| 6 | Only the 15 labelled | Compliance Management for Branch Operations, Certified Life Insurance Licensing Program and Introduction to AI in Finance carry no CIRO label. |
| 7 | Hours and credits apart | Course pages show "50 hours · 20 PD credits"; the CIRO table has separate Hours and PD credits columns. |
| 8 | Disclaimer | Appendix A disclaimer under every credit box, the CIRO table and the CIRO FAQ. |
| 9 | Firms line | On the CIRO page, firms section. CIRO page heading also uses Appendix A. |
| 11, 15 | Hidden courses | 13 courses in all: 9 over the BC PTIB line (40+ hours and $4,000+), both Medical Terminology courses, Software Developer and Web Developer are off the site and the sitemap. Their addresses redirect to the subject page. The rule is in `hideReason()` in `shared/curate.mjs`, so a course reappears automatically once its LMS price or hours drop below the line. |
| 13 | Exam preparation titles | CEH, CISSP and CCSP courses are now "… Exam Preparation". Old addresses redirect. |
| 19 | Exam mapping | Appendix D: AZ-900, PL-300, AWS Cloud Practitioner, AWS Solutions Architect, MOS Excel Associate (Excel levels and Data Analysis with MS Excel). Security+ Bootcamp unmapped until rebuilt. Each exam links to the vendor's page instead of printing a fee. |
| 20 | Intakes | Career-track courses show the next intake (first Monday: 4 Jan, 1 Feb, 1 Mar, 5 Apr 2027), length in weeks at 4 live hours a week, and the Saturday or Tue/Thu evening schedule. Dates live in `src/data/intakes.ts`. |
| 21 | Objective and pathway | All 16 career-track courses have a course objective, skills, roles and a link to their track. |
| 22 | FAQ | Appendix C answers on the FAQ page, including job help. Home FAQ answers aligned. |
| 24 | info@ everywhere | Refund policy, terms and partnerships now use info@qacademy.ca. |
| 26, 27 | Instructors | Only the 8 people with consent on file and a profile are shown (Meher has no profile yet). Mukesh Kumar, Ritesh Mukherjee, Raunak Ansari and Dev Vishwakarma are Master Instructors with photos; the others are listed without photos. The list is `CONSENT_ON_FILE` in `src/data/people.ts`. |
| 30 | Job support wording | FAQ uses Appendix F wording; no placement or employer partners anywhere. |
| Tech 1 | Mobile validation | libphonenumber-js (mobile metadata) on the contact form, checkout and Ask Q. The country selector passes the ISO code; landlines fail; India needs 10 digits starting 6 to 9; numbers are sent in E.164 (up to 15 characters plus "+"). |

## Needs someone else

| # | Item | Owner | What is needed |
|---|---|---|---|
| Tech 2 | Login and sign-up | Done | The LMS plugin only accepted requests from qacademy.ca, so staging and Vercel were refused. Version 1.0.1 was installed on learn.qacademy.tech on 6 Dec 2026; the login pop-up on Vercel and staging now reaches the LMS (tested with a non-existent account, which gets "Invalid username or password"). |
| Tech 1 | Server-side phone check | LMS team | Check the number again on the LMS before any OTP, and confirm the phone column holds 16 characters (E.164 with "+"). |
| Tech 3 | Published courses vs the site | Goutam | `docs/lms-course-check.csv` lists all 196 LMS records: 169 shown, 12 merged into a duplicate, 15 hidden with the reason. |
| 1 | CIRO course IDs | Compliance | Send the ID for each course from its letter. |
| 10, 12, 18 | Prices | Nalin, then the LMS | Prices come from the LMS and checkout charges the LMS price, so the Appendix B prices must be changed in the LMS, not on the site. |
| 14 | Data Engineering on Microsoft Azure | Nalin | Retire it or rebuild it for DP-700. It is not mapped to any exam yet. |
| 16 | Duplicate programs | Nalin | Java and Python full stack courses are hidden for now; the two Data Science Programs remain. |
| 17 | Live vs total hours | Nalin | The LMS has one hours figure per course. |
| 20 | Intake dates | Nalin | Confirm weekend instructor availability for the dates shown. |
| 22 | Funding answer | Compliance | Ready in the code (`FUNDING_CONFIRMED` in `src/pages/Help.tsx`); switch it on once WorkBC confirms the courses qualify. |
| 23 | General phone line | Prabhat | Add it to `CONTACT.general.phone` in `src/data/site.ts`; it then shows on Contact, How to enrol, the FAQ and Ask Q. |
| 25 | Kelowna address | Tejal | Decision pending. |
| 29 | Learner stories | Nalin, Daniel | Publish only with written consent (Appendix F). |
| 32 | Which build goes live | Prabhat | Vercel and staging now run the same code. |
| 34, 35 | Privacy review, GST | Compliance, Finance | Before ads and before live payment. |

## Compliance review, 9 December 2026 (Prachi Tyagi)

| # | Item | Status | Detail |
|---|---|---|---|
| R1 | Client logos | Done | All logos removed from Home and For corporate. Plain-text list under "Organizations whose staff have trained with Q Academy", plus "Listing an organization does not mean it endorses Q Academy". Logo files kept in public/media/clients. |
| R2 | FAQ answers | Done | Answers existed but loaded collapsed. FAQ page, course pages and home now show every answer open. QC checks every answer is visible. |
| R3 | "and exam fees" | Done | Footer and CIRO course pages read "before tax". Courses with a vendor exam say "Vendor exam fee not included". |
| R4 | "17 to 60" | Done | About and Life at Q Academy now say "adult learners and working professionals". |
| R5 | Unaccredited finance courses | Done | No CIRO tag on Compliance Management for Branch Operations or Introduction to AI in Finance. Certified Life Insurance Licensing Program hidden (redirects to the Finance subject page). |
| C1 | Vercel links | Done | No page links to the Vercel address and Vercel sends noindex. Before Vercel is taken down, IT must move /api/catalog, /api/reviews and /api/blog (nginx proxies them to Vercel). |
| C2 | Refund policy | Proposed | Pro-rata formula with example, self-paced rule and the BPCPA line published on the policy, FAQ, course pages and How to enrol. Awaiting Compliance text or sign-off. |
| C3 | PFP certificate line | Done | Exact wording under the title. Title unchanged. |
| C4 | CIRO titles | Done | All 15 match the approved list. |
| C5 | Google rating | Done | "4.4 on Google (7 reviews, as of December 2026)". Fixed values in GOOGLE_RATING (src/data/site.ts). |
| C6 | Terms | Proposed | Legal name, three clauses softened. For legal review. |
| C7 | Instructor lists | Done | Home and About show the same four Master Instructors (since 6 Dec). |
| C8 | CIRO prices | Open (Nalin) | LMS prices: SFP $450 (50 h), PFS $650, PFP $750, AFPS $875. Change in the LMS. |
| A1 | CIRO course IDs | Done | All 15 IDs from Ramkumar's CIRO Course ID List (9 Dec), shown on each course page and in the CIRO page table. His list titles 26-0395P "Personal Financial Services Advice"; the site keeps "Personal Financial Services" (C4) until Compliance confirms. |
| A2 | FAQ answers | Waiting on Compliance | Current answers stay until Compliance text arrives. |
| A3 | Privacy policy | Proposed | Privacy Officer (name needed), retention periods, storage outside Canada, Ask Q, marketing consent. For legal review. |
| A4 | Terms sections | Proposed | Payment, Certificates, Complaints and disputes added. For legal review. |
| A5 | Trademark note | Done | Footer, extended to CompTIA, ISC2 and EC-Council. |
| A6 | Enrolment email | Open (IT) | WooCommerce order email needs course, start date, price and refund policy. |
