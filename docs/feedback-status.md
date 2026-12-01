# Q Academy redesign: feedback status

Site: https://qacademy-redesign.vercel.app · Updated 29 Nov 2026 (also written to the QA audit sheet, columns K and L)

Status key: **Done** (live on the Vercel site) · **Partly** (part done, rest noted) · **Needs input** (waiting on a decision or content from Q Academy) · **Blocked** (needs a backend or LMS fix first)

## 1. Nalin Jha: design review (email "website revamping", 28 Nov)

| # | Feedback | Status | What was done / what is needed |
|---|---|---|---|
| N1 | AI course photos (misspellings, cropped banners) | Done | All AI artwork removed. Every course uses one typographic cover system: category colour, icon, title. CIRO courses are navy and gold. |
| N2 | Partner logos contradict the text | Done | Unrelated logos removed. Strip now names the Canadian clients as text. Logos can be added once written permission is on file. |
| N3 | "Trending now" duplicates and odd prices | Partly | The three CompTIA/CEH duplicates are merged (196 LMS records become 180 courses). Prices come from the LMS and need business review: see `docs/price-review.csv` (116 checks). |
| N4a | "Instructor-led" vs "Self-paced, live or hybrid" contradiction | Done | Each course shows its own delivery mode (Self-paced or Instructor-led). Homepage copy no longer says every session is live. |
| N4b | Metadata names Victoria/Vancouver; footer says Kelowna | Done | Metadata now names Q Academy Ltd., Kelowna. |
| N4c | CISE labelled Expert | Done | CIRO course levels are set explicitly (CISE is Beginner). "Level 1" and "Intro" courses no longer show as Expert. |
| N4d | Uneven pricing (AFPS vs ALETA) | Needs input | Prices are the LMS prices. Listed in `docs/price-review.csv` for the business to correct in the LMS. |
| N5 | Course page gaps (instructor, start date, CE credits, certificate, testimonials, FAQ, thin requirements) | Partly | Added: intake / start-any-time block, certificate block, course FAQ, support email, structured data. Still needs content: instructor per course, CE credit values, real intake dates, testimonials per course. |
| N6 | Sections blank until scrolled (CIRO block, faded title) | Done | Animations no longer hide content; everything renders at rest. |
| N7 | Footer doesn't mention CIRO | Done | "Finance & CIRO" footer column replaces "Popular courses". |
| N8 | CIRO as its own top-menu item with dropdown (tracks, CE finder, firms) | Done | "Finance & CIRO" is the first menu item: both learning paths, CE course finder, For firms and branches. |
| N9 | Dedicated CIRO landing page | Done | `/ciro`: what accreditation means, two learning paths, CE course finder with filters, certificates, compliance support, firms section, FAQ. CE credit column appears automatically once credit values are added. |
| N10 | CIRO on the homepage straight away, navy band | Done | CIRO badge in the hero; navy CIRO band directly under it. |
| N11 | Premium CIRO cards (badge, CE credits, instructor credentials, Enrol / Train your branch) | Partly | Navy/gold cards with "Enrol individually" and "Train your branch". CE credits and instructor credentials need data. |
| N12 | Buyer proof (bank / credit union quote, advisors trained, group pricing) | Partly | Group-pricing section for firms is live. Quote and "advisors trained" number need content. |
| N13 | Exact CIRO accreditation wording; careful with PFP® | Needs input | Badge wording is one setting (`src/data/ciro.ts`, `CIRO_LABEL`), currently "CIRO-accredited". Confirm against the accreditation letter. Designation names (PFP) removed from "Who it is for". |
| N14 | 15 vs 25 count mismatch | Done | CIRO course pages link to "All 15 CIRO CE courses", not the 25-course finance subject. |

## 2. Prabhat Sachan: email request (28 Nov)

| # | Request | Status | Notes |
|---|---|---|---|
| P1 | Include all API integrations in the Vercel code itself | Partly | Done in code: live courses, blog and Google reviews from the LMS (Vercel functions `api/catalog`, `api/blog`, `api/reviews`), and enquiry, business-lead and careers forms posting to LMS endpoints. Cart and checkout now run on the LMS too (30 Nov, see QA-03). |
| P2 | Structure so it deploys directly to Prod with no manual integration | Partly | Deploys as one Vercel project with no manual steps. Before production: remove the `noindex` header in `vercel.json`, point qacademy.ca DNS, add GTM/GA4. |
| P3 | Use GitHub repo MSquareMedia/QAcademy | Needs input | Code is not pushed yet. Waiting for the go-ahead to push to that repo. |

## 3. Prabhat Sachan: QA audit (QAcademy_Website_QA_Audit)

| ID | Finding | Status | Notes |
|---|---|---|---|
| QA-01 | Forms don't submit | Done | Enquiry → `contactus/v2/users`; employer, CIRO branch and partner leads → `contact-bussiness/v2/users`; job applications with résumé → careers form 10998. One test enquiry was accepted by the LMS (HTTP 200). Inbox delivery still to be confirmed by the team. |
| QA-02 | No student login / LMS link | Done | "Log in" in header, mobile menu and footer opens the LMS sign-in page (`learn.qacademy.tech/dashboard-2/`), approved as the one qacademy.tech exception. The LMS `bypasslogin` hole still needs a backend fix. |
| QA-03 | No enrolment / cart / Stripe | Built, needs one live test order | 30 Nov: Add to cart on every paid course with an LMS product (`src/lib/cart.ts`, `/cart`). Guest cart on the LMS Woo session (tested: add works, CAD totals). Promo codes. Checkout sends the buyer to Stripe (`/checkout`) or Razorpay (`/checkout-razorpay`); return pages `/checkout-success` and `/checkout-failed` confirm the Stripe session with the LMS. No site login: students sign in to the LMS dashboard in the browser. Not yet tested end to end (it creates a real order): needs one test purchase, confirmation that guest orders create the LMS account and enrolment, and a live (not `pk_test`) Stripe setup. Free courses and courses without an LMS product stay enquiry-led. |
| QA-04 | No consent notice / spam protection | Done | Privacy notice with link, optional marketing opt-in (unticked), hidden spam trap on all forms. |
| QA-05 | No analytics / GTM | Done | GTM-KDJM9HPB and GA4 G-H843X9QYT5 (same as live qacademy.ca) load after cookie consent, only on qacademy.ca. Events: generate_lead, job_application, view_item, search, enrol_click, phone/email/login clicks. |
| QA-06 | Client-rendered, no canonical / OG / JSON-LD | Done | All pages prerendered (`scripts/prerender.mjs`); meta and JSON-LD in the initial HTML. |
| QA-07 | One personal contact only | Partly | sales@qacademy.ca shown on course pages and form errors. Needs confirmed info@ / support@ addresses and support hours. |
| QA-08 | Entity and address inconsistent | Partly | "Q Academy Ltd." used everywhere. Campus street addresses need confirmation. |
| QA-09 | Unverified claims (CIRO, clients, India partners) | Partly | India-specific partners (NASSCOM, IIT Guwahati, ESSCI) removed. Client names and CIRO wording still need sign-off. |
| QA-10 | No testimonials | Done | Google reviews (4.4 rating, 5 reviews) shown on home and For Individuals, read live from the LMS widget. Not shown on CIRO pages because none are about finance courses. |
| QA-11 | No regulatory disclosure; "diploma" wording | Partly | "Diploma" wording removed. Disclosure statement needs compliance input. |
| QA-12 | Generic delivery mode on every course | Done | Per-course delivery (Self-paced / Instructor-led) on cards, tiles, fee box and FAQ. Homepage copy fixed. |
| QA-13 | No start dates / intakes | Partly | "Start any time" for self-paced; "Next intake confirmed by an advisor" for instructor-led. Needs real intake dates. |
| QA-14 | No certificate information | Done | Certificate block on every course; vendor exam certifications separated from the Q Academy certificate. |
| QA-15 | 34 thin courses, missing levels and images | Done | 180 LMS courses; the 5 without descriptions are noindexed and out of the sitemap. |
| QA-16 | No 301 redirect map | Done | 194 redirects in `vercel.json` (e.g. `/course/powerbi/4090` → `/courses/power-bi`, `/finance` → `/ciro`). |
| QA-17 | Soft 404 (HTTP 200) | Done | Unknown URLs return HTTP 404 (`dist/404.html`). |
| QA-18 | Device policy contradiction | Done | One policy: live classes need a laptop/desktop with webcam; self-paced material can be viewed on a phone. |
| QA-19 | MSM parent group statement dropped | Needs input | Leadership decision. Not shown, per the brand guide (parent stays in the background). |
| QA-20 | 211 vs 196 course count | Done | Site now shows the 180 unique LMS courses; brochure-only courses removed. |
| QA-21 | No "How online learning works" page | Open | Not built yet. |
| QA-22 | No instructor on course pages | Needs input | Needs a course-to-instructor mapping. |
| QA-23 | Unverified prices; "Register for free" CTA | Partly | CTA now reads "Request free access". Prices in `docs/price-review.csv`. |
| QA-24 | Instructors without photos / bios | Partly | All 21 photos that exist are shown as full cards. 31 instructors have no photo on qacademy.ca, the brochures or the LMS, so they're listed in a text section. Send photos to complete. |
| QA-25 | Careers apply form | Done | Résumé upload (PDF/Word, 5 MB) posting to the LMS careers form. |
| QA-26 | Search drops characters | Done | Input is local and the URL update is debounced. |
| QA-27 | No booking link | Needs input | Needs a Calendly / Zoho Bookings link. |
| QA-28 | Policies don't match | Partly | Refund wording now enquiry-led. Needs privacy officer email and legal review. |
| QA-29 | AI / stock imagery | Partly | Course art replaced. Hero and section photos are Q Academy's own site photos; contact mock-up removed; duplicate photo removed. Real class photos welcome. |
| QA-30 | Image and bundle performance | Partly | Large photos recompressed about 40% (originals in `image-originals/`). WebP still to do. |
| QA-31 | Empty alt text | Partly | Logos and team photos have alt text. Full accessibility audit still to do. |
| QA-32 | noindex on preview | Done (by design) | Remove at launch. |
| QA-33 | Copy-edit pass | Done | Canadian English, double spaces, "Fundamentals of", stray periods, CS Level levels. |
| QA-34 | No global search / newsletter | Partly | Header search icon on every page. Newsletter not built. |
| QA-35 | Labs, webinars, delete account | Partly | Old URLs redirect. Account deletion depends on the login decision. |

## 4. Goutam Rajak: integration sheet

| Item | Status | Notes |
|---|---|---|
| Subject areas, trending, blog not from LMS | Done | Live from LMS through `api/catalog` and `api/blog`. |
| Enquiry form not dynamic / contact API not connected | Done | Connected (see QA-01). |
| Courses menu / categories from LMS | Done | Menu, subjects and catalogue are built from live LMS data. |
| Course details: add to cart, payment gateways | Built | Stripe and Razorpay through the LMS. See QA-03. |
| India visitors → Indian site | Not done (by decision) | You chose no redirect. |
| Learner registration endpoint | Blocked | Login/sign-up security fixes needed first. |
| Corporate enquiry integration | Done | `contact-bussiness/v2/users`. |
| Careers / Forminator 8143–8144 | Done | Canadian form 10998 (8144 is the India form). |
| Google Reviews | Done | Live from the LMS widget. |
| Email notifications | Needs input | Handled by the LMS. Confirm the routing inbox (currently renz.pangco@msmunify.com, as on qacademy.ca). |
| Analytics / conversion tracking | Done | See QA-05. |

## 5. Issues list (Akansha Negi, shared with Nalin, 20 Nov)

| # | Issue | Status |
|---|---|---|
| 1 | Unrelated Google certificate text on course pages | Done: not carried over |
| 2 | India reviews on every course page | Done: only Google reviews, not on course or CIRO pages |
| 3 | Instructors link 404 | Done: `/instructors` works |
| 4 | Expired 2024 webinars selling | Done: removed; old URLs redirect |
| 5 | Canada/India contact mix | Done: Canadian details only |
| 6 | "600+ courses" claim | Done: real count from the LMS |
| 7 | Mobile homepage broken | Done: tested at 375 px |
| 8 | Stripe in test mode | Blocked: backend (QA-03) |
| 9 | Search box locked | Done: catalogue search works |
| 10 | "Register for Free" reloads home | Done: no dead buttons |
| 11 | Course tabs don't switch | Done: single-page course layout |
| 12 | Add Job / View Applicants exposed | Done: not ported |
| 13 | Careers "Available Jobs" empty | Done: 11 roles with pages |
| 14 | FAQ lists four other colleges | Done |
| 15 | Universities and Individuals pages identical | Done: separate pages with tailored content |
| 16 | Level labels backwards | Done |
| 17 | Blog cards show "&hellip;" | Done |
| 18 | Data & Analytics page copy | Done: page retired, URL redirects |
| 19 | Data Science page cut-off sentence | Done: page retired, URL redirects |
| 20 | "Third-Party Linkst" typo | Done |
| 21 | Privacy policy names Indian company | Done: Q Academy Ltd., Kelowna (legal review pending) |
| 22 | Refund policy doesn't cover self-paced | Needs input: rule for self-paced refunds |
| 23 | Refund email on a different domain | Done: sales@qacademy.ca used consistently |
| 24 | NSDC partnership claim | Done: removed |
| 25 | Child coding review on professional pages | Done: not carried over |
| 26 | Unsourced 32% / 43% / 45% stats | Done: removed |
| 27 | "guha guha" placeholder instructor | Blocked: LMS profile to fix in the LMS |
| 28 | Eton staff emails as instructors | Blocked: LMS course data to fix in the LMS |
| 29 | LMS footer outdated | Blocked: LMS theme |
| 30 | Enquiry dropdown lists 6 programs | Done: every subject area plus CIRO in the dropdown |
| 31 | Program classification like CSI | Done: "Finance & CIRO" first in the menu with tracks, and a "By accreditation body" column in Courses |
| 32 | Programs should reflect the accreditation body | Done: CIRO and certification bodies (Microsoft, AWS, CompTIA, EC-Council, (ISC)²) shown on cards, course pages, catalogue filter and menu |

## 6. Course content audit (Q_Academy_Course_Content_Audit.xlsx, 30 Nov)

| Item | Status | Notes |
|---|---|---|
| Course counts in visible text ("15 CIRO-accredited courses" and similar) | Done | Removed everywhere: top bar, home, CIRO page and meta, menus, course list, subject cards, instructor, blog and footer links. Counts stay internal only. |
| Course objective (missing on all courses) | Drafted | `src/data/course-content.json`, drafted from each course's own LMS text. Content team to review. |
| Learning outcomes (thin or missing) | Drafted | Drafted outcomes fill courses with fewer than 4; CIRO courses use the approved outlines. |
| Career pathway (missing on all) | Done | Roles per course plus "Next course in your path" (next level, next CIRO course, or a higher-level course in the subject). No salary figures. |
| Professional profile value (missing on all) | Done | "What you can show employers": certificate, CIRO CE or exam readiness, LinkedIn Licences and certifications. |
| At-a-glance strip with credential and start | Done | Six tiles: length, level, delivery, start, credential, price. |
| Skills chips | Done | 6 to 8 per course. |
| Sticky enrol bar on phones | Done | Course pages, below the large-screen breakpoint. |
| CE credit values (CIRO) | Needs Q Academy input | Value per course from the accreditation letter; the UI shows it once `ceCredits` is set in `src/data/ciro.ts`. |
| Data issues (price 0, duplicate overviews, price or level checks) | Needs Q Academy input | Listed in column R of the audit; these are LMS data, fix at source. |

## 7. Tejal Laul: second review (30 Nov, before 15 Dec social and TikTok launch)

| # | Item | Status | Notes |
|---|---|---|---|
| 1 | Remove "Campuses: Victoria, BC and Vancouver, BC"; replace "hybrid" | Done | Removed from About and Contact. All in-person, campus and hybrid wording now says online, self-paced or live online (home, FAQ, formats, course pages, CIRO, corporate, audience pages, Ask Q). |
| 2 | Careers page (11 on-site roles, partner colleges, first aid/WHMIS/forklift) | Restored (1 Dec) | Nikhil asked for the qacademy-careers Life and Careers pages inside the site header and footer. `/careers` is live again with 12 roles from `src/people/roles.ts`, the role drawer and the step-by-step application (posts to LMS careers form 10998); Careers is in the footer, not the main menu. Tejal asked to hide it until roles are confirmed, so confirm the role list with her. |
| 3 | General enquiries email and phone; remove "meet for coffee" | Partly | "Students and general enquiries: sales@qacademy.ca" added; coffee line removed. Needs Q Academy: a general phone line, and confirmation that Neha Chaudhary's details and sales@ are correct. |
| 4 | Blog looks inactive (no posts after 26 Aug) | Done (dates hidden) | Dates removed from blog cards and article pages. New articles still recommended. |
| 5 | Privacy policy: cookies, Meta and TikTok pixels, consent, email | Partly | Cookie section rewritten: essential storage, analytics and Meta/TikTok pixels load only after Accept. Privacy email added (sales@ until a privacy@ inbox exists). Needs legal review before ads. |
| 6 | Terms, refunds, student login links | Done | Footer links: /terms-and-conditions, /cancellations-refund, /privacy-policy, Student log in (LMS). Also new /how-to-enrol and /faq in footer and the About menu. |
| 7 | About claims IT, cloud, data, cyber but featured instructors are design/Office/sales | Done | Featured instructors now: Dr. Gaurav Hajela (data, ML), Chirantan Lonkar (data, AWS), K.M. Prasunamba (full stack), Mukesh Kumar (AI, Python), Ben J. Cote (Microsoft, business). Full list has 9 more IT instructors. No cyber specialist has a photo. |
| 8 | "15 CIRO courses" but 3 shown; Free and unusual prices | Partly | Counts removed site-wide. Price 0 now shows "On request" (no "Free"), and the free-course section on For Individuals is removed. Prices for Digital Marketing Bootcamp ($11,000/20 h), Fundamentals of DevOps ($3,700/10 h), Data Platform Architecture ($2,500/2 h) need checking in the LMS. |
| 9 | Outcomes, syllabus, prerequisites, who it is for, every course | Done (draft) | Learning outcomes, curriculum, prerequisites (LMS list or a level-based statement) and who it is for on every course page. Drafted text needs content review. |
| 10 | Certificate or exam, and whether the exam fee is included | Done | Certificate on every course; named vendor exam and "Exam fee: Not included" on the 10 exam courses (`src/data/exams.ts`). |
| 11 | Format, next start, duration in weeks, schedule | Partly | Format, start (any time / rolling intakes), hours and schedule line shown. Weeks and fixed class schedules need intake data from Q Academy. |
| 12 | How to enrol section | Done | /how-to-enrol: steps, payment options, taxes, refunds, after payment and login. Linked from course pages, cart, footer, FAQ. |
| 13 | FAQ page | Done | /faq with online format, certificates, exam fees, refunds, funding, technical needs, support, job help; FAQPage structured data. Home FAQ links to it. |
| 14 | IT and data student stories | Needs Q Academy input | Need real stories with permission. Google reviews already shown. |
| 15 | Job support (resume, LinkedIn, interviews, capstone, employer partners) | Needs Q Academy input | Not added: we cannot describe services that are not confirmed. FAQ says we do not promise placement. |
| 16 | Lead with IT, data and cloud | Done | New title "Online IT, Data and Cloud Courses in Canada", new home hero, subjects and trending courses before the CIRO band. CIRO kept as a track (hero chip, top bar). |
| 17 | Map industry exams per IT course | Partly | Mapped where the course title names the exam (AWS CLF-C02, SAA-C03, DEA-C01; AZ-900; Security+ SY0-701; CEH; CISSP; CCSP). Suggested, needs content check: Power BI to PL-300; Excel levels to MO-210; Azure data engineering course: DP-203 is retired, consider DP-700. |
| 18 | Authorised training partner (Microsoft, AWS, CompTIA) | Summary sent | See the summary sent with this update. |
| 19 | No "accredited", "certified", "job guarantee" without permission | Done, one check | No "guarantee" claims. "Certified" appears only in vendor exam names and instructor credentials. "CIRO-accredited" remains on the CIRO track: confirm the wording matches the accreditation letter. CIRO course "Professional Financial Planning Certification" has "Certification" in its title: confirm. |
