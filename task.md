# Q Academy Codebase Audit — Task List

Prioritized action items from the full codebase scan (verified against commit `a416cc3`).

## 1. Critical & High Priority (Bugs & Security)

- [x] **Fix Stripe checkout completion error handling & storage fallback** (`src/lib/cart.ts`, `src/pages/Cart.tsx`)
  - `completeStripe(sessionId)` now checks `if (!order)`, `ok(...)` on `get-checkout-session` and `payment`, and `['processing', 'completed']` before clearing `ORDER_KEY` and cart.
  - `CheckoutSuccess` now catches confirmation errors and renders `"Payment confirmation is pending"` instead of `"You are enrolled"`.
- [x] **Fix `/api/blog` course link resolution and 404 caching** (`api/blog.mjs`, `api/catalog.mjs`)
  - Passed curated catalog courses (via `loadCatalog()` with fallback to `src/data/generated/catalog.json`) to `curateBlog(posts, index, courses)`.
  - Moved `Cache-Control: public, s-maxage=900, stale-while-revalidate=86400` after the `404` check and set `no-store` on `404` responses.
- [ ] **Confirm production LMS hosts and lead recipient** (`shared/context.mjs`, `src/lib/lms.ts`)
  - Verify whether `LMS_BLOG_HOST` (`https://learnqacdstg.wpenginepowered.com`) should remain staging or point to production.
  - Confirm `LEAD_RECIPIENT` (`renz.pangco@msmunify.com`) before launch and avoid relying on client-supplied `recipient` if the WordPress endpoint allows arbitrary addresses.
- [x] **Gate `dataLayer` event queuing behind cookie consent** (`src/lib/analytics.ts`)
  - Gated `track()` behind `consentGranted` (`getConsent() === 'granted'` / `setConsent('granted')`) so `phone_click`, `email_click`, `outbound_click`, and page URLs are not pushed to `window.dataLayer` before consent.
- [x] **Fix `null` course prices being treated as `0` (Free)** (`shared/curate.mjs`)
  - Checked `v != null && String(v).trim() !== ''` across `[c.sale_price, c.regular_price, c.price]` before `Number(...)` so `null`/`''` stay `null` and `sale_price === 0` does not fall back to `regular_price`.
- [x] **Harden `scripts/prerender.mjs` static server** (`scripts/prerender.mjs`)
  - Bound the temporary server to `127.0.0.1` instead of all interfaces.
  - Guarded `decodeURIComponent` in `try/catch` (returning `400`) and verified resolved file paths stay inside `DIST` (returning `403` on traversal).
- [x] **Validate Stripe checkout redirect URLs** (`src/lib/cart.ts`)
  - `checkout()` now validates `protocol === 'https:'` and `hostname === 'checkout.stripe.com'` before redirecting.
- [x] **Validate scraped avatar URLs** (`shared/reviews.mjs`)
  - Enforced `https://` / `http://` on scraped `avatar` URLs in `parseReviews()`.

## 2. Medium Priority (SEO, Race Conditions & Edge Cases)

- [x] **Add `useMeta()` to `Home.tsx`** (`src/pages/Home.tsx`)
  - `Home` now calls `useMeta(...)` so navigating back to `/` resets the title and meta tags.
- [x] **Fix remaining SEO/Meta tag management** (`src/lib/meta.ts`, `src/pages/Cart.tsx`, `src/pages/Course.tsx`, `src/pages/NotFound.tsx`)
  - `useMeta` now reads `pathname` from React Router's `useLocation()` and includes it in `useEffect` dependencies.
  - Added shared `useNoIndex()` in `src/lib/meta.ts` that reuses any existing `meta[name="robots"]` tag across `Cart.tsx`, `Course.tsx`, and `NotFound.tsx`.
- [x] **Serialize cart mutations & fix `add_to_cart` tracking** (`src/lib/cart.ts`)
  - Queued `addToCart`, `removeFromCart`, `applyCoupon`, and `removeCoupon` through `enqueue()` to prevent concurrent `cookies` overwrites and double-click races.
  - Moved `track('add_to_cart')` into the `ok(e)` branch so it only fires when an item is actually added.
- [x] **Handle async failures & avoid permanent fallback lock-in** (`src/pages/BlogPost.tsx`, `src/pages/Course.tsx`, `src/lib/catalog.ts`, `src/lib/blog.ts`, `src/lib/reviews.ts`)
  - Added `.catch()` to `loadPostBody()` in `BlogPost.tsx` and `loadCourseDetail()` in `Course.tsx`.
  - Sanitized live `/api/blog` HTML via `sanitizeArticleHtml()` in `src/lib/blog.ts` before `dangerouslySetInnerHTML` in `BlogPost.tsx`.
  - Allowed transient fetch failures in `startLiveCatalog()`, `startLiveBlog()`, `loadCourseDetail()`, and `useReviews()` to retry instead of permanently caching failure, and guarded `setData` on unmount in `useReviews()`.
- [x] **Fix `Courses.tsx` search memo & `Home.tsx` / `Ciro.tsx` non-null assertions** (`src/pages/Courses.tsx`, `src/pages/Home.tsx`, `src/pages/Ciro.tsx`)
  - Added `draft` to the `results` `useMemo` dependency array in `Courses.tsx`.
  - Replaced `!` non-null assertions on `CIRO_COURSES.find(...)` with safe `flatMap(... ?? [])` in `Home.tsx` and `Ciro.tsx`.
- [x] **Fix `lms.ts` non-JSON 200 handling & `formatDate()` ISO timestamps** (`src/lib/lms.ts`, `src/lib/blog.ts`, `src/main.tsx`)
  - `lms.ts` `send()` now throws `SubmitError` on unparseable non-JSON responses instead of treating `{}` as success.
  - `formatDate()` in `src/lib/blog.ts` now supports both `YYYY-MM-DD` and full ISO timestamps.
  - `trackPageView` in `src/main.tsx` now observes `<title>` updates via `MutationObserver` (with a 1500ms fallback) instead of a fixed 300ms timeout.
- [x] **Harden API & curation scripts** (`api/*.mjs`, `shared/*.mjs`, `scripts/*.mjs`)
  - Added in-flight fetch deduplication in `api/blog.mjs` and `api/catalog.mjs`, in-memory `memo` + dedup in `api/reviews.mjs`, and removed `detail` from 502 responses.
  - Added `fetchAllPosts` pagination beyond `per_page=100` in `shared/blog.mjs` for `api/blog.mjs` and `scripts/snapshot.mjs`.
  - Checked `r.ok` with a 15s timeout on `LMS_REVIEWS_URL` in `scripts/snapshot.mjs` and XML-escaped `public/sitemap.xml` URLs.
  - Anchored `OLD` regex to hostnames, used case-insensitive `http(s):` checks, and used `sanitize-html` in `plain()` in `shared/blog.mjs`.
  - Fixed `summaryOf` (`lastIndexOf === -1`) and `decode()` (`String.fromCodePoint`) in `shared/curate.mjs`, and nested-tag truncation in `shared/reviews.mjs` `pick()`.

## 3. Accessibility & UI

- [x] **Improve modal, drawer, and keyboard navigation** (`src/components/AskQ.tsx`, `src/components/Navbar.tsx`, `src/components/EnquiryForm.tsx`, `src/people/careers.ts`, `src/people/life.ts`)
  - Added `aria-modal="true"`, `Tab` focus trap, focus restoration, `role="status"` on typing indicator, `aria-invalid`/`aria-describedby` on handoff inputs, and unmount timer cleanup in `AskQ.tsx`; synced `defaultProgram`/`course`/`defaultMessage` prop changes in `EnquiryForm.tsx`.
  - Closed `Navbar.tsx` mobile drawer on `Escape`/outside click and added `aria-controls` on desktop dropdown buttons.
  - Updated `src/people/careers.ts` to set `aria-hidden="true"` on `#drawer` in `openApply()`, preserve `#role=` on `closeApply()`, trap/restore focus for `#apply`, and remove duplicate `tabindex="0"` on `#drop`.
  - Added `ArrowLeft`/`ArrowRight`/`Home`/`End` navigation + roving `tabIndex` to `#dayTabs` and `role="tabpanel"` to `#timeline` in `src/people/life.ts`.
- [x] **Fix form accessibility, HTML semantics & mobile overlap** (`src/components/ApplicationForm.tsx`, `src/components/EnquiryForm.tsx`, `src/components/EnrolButton.tsx`, `src/components/ConsentBanner.tsx`, `src/components/Reviews.tsx`, `src/pages/Cart.tsx`)
  - Added `focus-within` ring on `#app-resume` label in `ApplicationForm.tsx` and namespaced error IDs (`app-*` vs `enq-*`).
  - Added `dark:text-[#ff8f86]` error contrast variant in `EnrolButton.tsx`.
  - Offset `ConsentBanner` (`bottom-20 sm:bottom-3`) so it does not overlap `AskQ` launcher on narrow viewports.
  - Moved `<p>` elements out of `<dl>` in `Cart.tsx` and removed duplicate `<h2>` in `Reviews.tsx`.

## 4. Cleanup & Consistency

- [x] **Remove unused `CLIENTS` export** (`src/data/site.ts`)
  - Replaced by `TRAINED_ORGS`.
- [x] **Remove remaining dead/unused code**
  - Unused `roles` variable in `scripts/snapshot.mjs` (already removed in `a416cc3`).
  - Removed unused exports: `INSTRUCTORS` (`src/data/site.ts`), `CIRO_NAMES` / `ciroBySlug` / `CIRO_HOURS` (`src/data/ciro.ts`), `courseLink` (`src/lib/askq.ts`), `priceOf` (`src/lib/catalog.ts`).
  - Removed unused standalone header/footer/skip/partners/ref CSS in `src/people/people.css`.
- [x] **Reconcile Ask Q `"free"` copy with `cad()`** (`src/lib/askq.ts`)
  - Updated `askq.ts` to match `'On request'` / starting-from pricing.
- [ ] **Align remaining copy & config inconsistencies**
  - Confirm contact/careers email domains (`EnquiryForm.tsx` now uses `info@qacademy.ca`, while `src/people/careers.html` still references `@qacademy.tech` / `careers@qacademy.tech`).
  - Replace remaining hardcoded `/media/site/...` paths in `Home.tsx` (USP card 6) and `Audience.tsx` with `IMG`.

## 5. Lint & CI Warnings (Oxlint)

- [x] **Fix React purity & effect `setState` warnings**
  - `src/components/Footer.tsx` (`react/purity`): Moved `new Date().getFullYear()` to module-level `YEAR`.
  - `src/components/ConsentBanner.tsx` (`react/set-state-in-effect`): Initialized `show` lazily in `useState(() => getConsent() === null)`.
  - `src/components/Navbar.tsx` (`react/set-state-in-effect`): Replaced effect `setState` with render-time route comparison (`prevRoute !== routeKey`).
  - `src/pages/BlogPost.tsx` (`react/set-state-in-effect`): Replaced synchronous `setBody(null)` in `useEffect` with slug-keyed state (`loaded?.slug === p.slug`).
- [x] **Fix `only-export-components` Fast Refresh warnings**
  - `src/components/EnrolButton.tsx` (`react/only-export-components`): Made `buyable` module-private (not exported).
  - `src/components/cards.tsx` (`react/only-export-components`): Moved `SUBJECT_ICONS`, `SUBJECT_TONES`, `CIRO_NAVY`, and `CIRO_GOLD` into `src/components/cardTheme.ts` and updated callers.
- [x] **Fix `no-unused-vars` warnings**
  - `shared/curate.mjs` (`eslint/no-unused-vars`): Aliased unused destructured `detail` to `_detail`.
  - `scripts/snapshot.mjs` (`eslint/no-unused-vars`): Unused `roles` already removed in `a416cc3`.
  - `scripts/snapshot.mjs` (`eslint/no-unused-vars`): Aliased unused destructured `html` to `_html`.
