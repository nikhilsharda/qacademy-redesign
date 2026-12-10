# Q Academy Codebase Audit — Task List

Prioritized action items from the full codebase scan.

## 1. Critical & High Priority (Bugs & Security)

- [ ] **Fix Stripe checkout completion error handling & storage fallback** (`src/lib/cart.ts`, `src/pages/Cart.tsx`)
  - Check `ok(...)` on `get-checkout-session` and `payment` in `completeStripe(sessionId)` before clearing `ORDER_KEY` and cart.
  - Handle missing `localStorage` (`lastOrder() === null`) on `/checkout-success` instead of silently skipping `get-checkout-session` / `payment`.
  - Surface payment confirmation failures in `CheckoutSuccess` instead of catching and rendering `"You are enrolled"`.
- [ ] **Fix `/api/blog` course link resolution and 404 caching** (`api/blog.mjs`)
  - Pass curated catalog courses (instead of `[]`) to `curateBlog(posts, index, courses)` so `/course/...` links resolve to `/courses/<slug>`.
  - Move `Cache-Control: public, s-maxage=900, stale-while-revalidate=86400` after the `404` check and set `no-store` on `404` responses.
- [ ] **Confirm production LMS hosts and lead recipient** (`shared/context.mjs`, `src/lib/lms.ts`)
  - Verify whether `LMS_BLOG_HOST` (`https://learnqacdstg.wpenginepowered.com`) should remain staging or point to production.
  - Confirm `LEAD_RECIPIENT` (`renz.pangco@msmunify.com`) before launch and avoid relying on client-supplied `recipient` if the WordPress endpoint allows arbitrary addresses.
- [ ] **Gate `dataLayer` event queuing behind cookie consent** (`src/lib/analytics.ts`)
  - Do not push `phone_click`, `email_click`, `outbound_click`, or full URLs into `window.dataLayer` before `getConsent() === 'granted'`.
- [ ] **Fix `null` course prices being treated as `0` (Free)** (`shared/curate.mjs`)
  - Check `== null` / `=== ''` before calling `Number(...)` so `null` price fields stay `null` instead of `0`, and handle `sale_price === 0` without falling back to `regular_price`.
- [ ] **Harden `scripts/prerender.mjs` static server** (`scripts/prerender.mjs`)
  - Bind to `127.0.0.1` instead of all interfaces.
  - Guard `decodeURIComponent` in `try/catch` (handle `URIError`) and verify resolved file paths stay inside `DIST` to prevent path traversal.
- [ ] **Validate external redirect and scraped avatar URLs** (`src/lib/cart.ts`, `shared/reviews.mjs`)
  - Validate Stripe/Razorpay checkout redirect hostnames in `checkout()` before `window.location.assign(url)`.
  - Enforce `https://` / `http://` on scraped `avatar` URLs in `parseReviews()`.

## 2. Medium Priority (SEO, Race Conditions & Edge Cases)

- [ ] **Fix SEO/Meta tag management** (`src/pages/Home.tsx`, `src/lib/meta.ts`, `src/pages/Cart.tsx`, `src/pages/Course.tsx`, `src/pages/NotFound.tsx`)
  - Call `useMeta()` in `Home.tsx` so navigating back to `/` resets `title`, `description`, `og:*`, and `canonical`.
  - Include route `pathname` in `useMeta` (from React Router rather than `window.location.pathname` so `MemoryRouter` works) and in its `useEffect` dependencies.
  - Reuse an existing `meta[name="robots"]` tag instead of appending duplicates across `Cart.tsx`, `Course.tsx`, and `NotFound.tsx`.
- [ ] **Serialize cart mutations & fix `add_to_cart` tracking** (`src/lib/cart.ts`)
  - Queue or lock `addToCart`, `removeFromCart`, `applyCoupon`, and `removeCoupon` to prevent concurrent `cookies` overwrites and double-click races.
  - Only fire `track('add_to_cart')` when an item is actually added, not when `!ok(e)` with `e.body?.items`.
- [ ] **Handle async failures & avoid permanent fallback lock-in** (`src/pages/BlogPost.tsx`, `src/pages/Course.tsx`, `src/lib/catalog.ts`, `src/lib/blog.ts`, `src/lib/reviews.ts`)
  - Add `.catch()` to `loadPostBody()` in `BlogPost.tsx` (so the skeleton doesn't spin forever) and `loadCourseDetail()` in `Course.tsx`.
  - Sanitize live `/api/blog` HTML before `dangerouslySetInnerHTML` in `BlogPost.tsx` (or ensure all live responses are guaranteed sanitized).
  - Allow transient fetch failures in `startLiveCatalog()`, `startLiveBlog()`, `loadCourseDetail()`, and `useReviews()` to retry instead of permanently caching failure, and guard `setData` on unmount in `useReviews()`.
- [ ] **Fix `Courses.tsx` search memo & `Home.tsx` / `Ciro.tsx` non-null assertions** (`src/pages/Courses.tsx`, `src/pages/Home.tsx`, `src/pages/Ciro.tsx`)
  - Add `draft` to the `results` `useMemo` dependency array in `Courses.tsx`.
  - Remove `!` non-null assertions on `CIRO_COURSES.find(...)` in `Home.tsx` and `Ciro.tsx`.
- [ ] **Fix `lms.ts` non-JSON 200 handling & `formatDate()` ISO timestamps** (`src/lib/lms.ts`, `src/lib/blog.ts`, `src/main.tsx`)
  - Treat unparseable non-JSON responses in `lms.ts` `send()` as errors instead of `{}` success.
  - Support full ISO timestamps in `formatDate()` (`src/lib/blog.ts`).
  - Ensure `trackPageView` in `src/main.tsx` waits for lazy route title updates instead of a fixed 300ms timeout.
- [ ] **Harden API & curation scripts** (`api/*.mjs`, `shared/*.mjs`, `scripts/*.mjs`)
  - Deduplicate concurrent in-flight upstream fetches in `api/blog.mjs` and `api/catalog.mjs`; add in-memory `memo` to `api/reviews.mjs`; remove internal `detail` error strings from 502 responses.
  - Paginate WordPress posts beyond `per_page=100` in `api/blog.mjs` and `scripts/snapshot.mjs`.
  - Check `r.ok` and add a timeout on `LMS_REVIEWS_URL` fetch in `scripts/snapshot.mjs`, and XML-escape URLs in `public/sitemap.xml`.
  - Anchor `OLD` regex in `shared/blog.mjs` to hostnames and use case-insensitive `http(s):` checks; replace regex tag stripping in `plain()` with `sanitize-html`.
  - Fix `summaryOf` (`lastIndexOf === -1`) and `decode()` (`String.fromCodePoint`) in `shared/curate.mjs`, and nested-tag truncation in `shared/reviews.mjs` `pick()`.

## 3. Accessibility & UI

- [ ] **Improve modal, drawer, and keyboard navigation** (`src/components/AskQ.tsx`, `src/components/Navbar.tsx`, `src/people/careers.ts`, `src/people/life.ts`)
  - Add `aria-modal="true"`, focus trap, and focus restoration to `AskQ.tsx` (`role="status"` on typing indicator; `aria-invalid`/`aria-describedby` on handoff inputs; cancel timeout on unmount; sync `EnquiryForm` prop changes).
  - Close `Navbar.tsx` mobile drawer on `Escape`/outside click and add `aria-controls` to desktop dropdown buttons.
  - Update `aria-hidden` on `#drawer`, preserve `#role=` on `closeApply()`, add focus trap/restoration, and remove duplicate `tabindex="0"` on `#drop` in `src/people/careers.ts`.
  - Add arrow-key navigation + roving `tabIndex` to `#dayTabs` and `role="tabpanel"` to `#timeline` in `src/people/life.ts`.
- [ ] **Fix form accessibility, HTML semantics & mobile overlap** (`src/components/ApplicationForm.tsx`, `src/components/EnquiryForm.tsx`, `src/components/EnrolButton.tsx`, `src/components/ConsentBanner.tsx`, `src/components/Reviews.tsx`, `src/pages/Cart.tsx`)
  - Add visible focus ring on `#app-resume` label in `ApplicationForm.tsx` and namespace error element IDs (`app-*` vs `enq-*`).
  - Add `dark:` error text contrast variant in `EnrolButton.tsx`.
  - Prevent `ConsentBanner` and `AskQ` launcher from overlapping on narrow viewports.
  - Move `<p>` elements out of `<dl>` in `Cart.tsx` and remove duplicate `<h2>` in `Reviews.tsx`.

## 4. Cleanup & Consistency

- [ ] **Remove dead/unused code**
  - Unused `roles` variable in `scripts/snapshot.mjs`.
  - Unused exports: `CLIENTS` and `INSTRUCTORS` (`src/data/site.ts`), `CIRO_NAMES` / `ciroBySlug` / `CIRO_HOURS` (`src/data/ciro.ts`), `courseLink` (`src/lib/askq.ts`), `priceOf` (`src/lib/catalog.ts`).
  - Unused standalone header/footer/skip CSS in `src/people/people.css`.
- [ ] **Align copy & config inconsistencies**
  - Reconcile `0` price display (`'On request'` in `src/lib/catalog.ts` vs *"free"* in `src/lib/askq.ts`).
  - Confirm contact/careers email domains (`sales@qacademy.ca` vs `careers@qacademy.tech`) and replace hardcoded `/media/site/...` paths in `Home.tsx` / `Audience.tsx` with `IMG`.
