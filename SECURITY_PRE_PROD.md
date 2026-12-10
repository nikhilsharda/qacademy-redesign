# Pre-Production Security Checklist — Q Academy

Summary of security concerns, backend dependencies, and launch configuration checks identified from the codebase and `docs/lms-api.md`.

---

## 1. Critical — WordPress / LMS Backend (Must Verify Before PROD)

- [ ] **Server-side payment verification (`POST /wp-json/lmscourses/v2/payment`)**
  - **Risk:** Currently, the browser posts `order_id`, `payment_token`, and `data` to `https://learn.qacademy.tech/wp-json/lmscourses/v2/payment` (`src/lib/cart.ts`).
  - **Action:** Confirm the WordPress `payment` endpoint verifies the Stripe `sessionID` directly with Stripe's API (or a signed Stripe webhook), checks `payment_status === 'paid'`, and confirms the paid amount/currency matches the WooCommerce order before enrolling the student.
  - **Related:** `POST /wp-json/lmscourses/v2/get-checkout-session` should not expose sensitive session data without ownership/session validation.

- [ ] **Strict CORS allowlist for cookie auth (`/wp-json/qacademy-auth/v1/*`)**
  - **Risk:** Storefront auth (`src/lib/auth.ts`) uses `credentials: 'include'` (session cookies). Per `docs/lms-api.md`, the LMS previously reflected any `Origin` with `Access-Control-Allow-Credentials: true`.
  - **Action:** Restrict `Access-Control-Allow-Origin` on `learn.qacademy.tech` strictly to `https://qacademy.ca` (and `https://staging.qacademy.ca` on staging), never arbitrary origins. Ensure auth cookies set `HttpOnly`, `Secure`, and appropriate `SameSite` flags, and enforce CSRF/Origin checks on state-changing requests.

- [ ] **Disable legacy `bypasslogin` and `user_id`-only endpoints**
  - **Risk:** `docs/lms-api.md` documents `GET /wp-json/user/v2/bypasslogin?user_id=<id>` (logs in using only `user_id`) and `GET /wp-json/user/v2/login` (tokenless login).
  - **Action:** Confirm `user/v2/bypasslogin` is disabled/removed on `learn.qacademy.tech`, and confirm `cart-add-item` / `checkout` ignore client-supplied `user_id` and bind orders to the authenticated session or guest cart.

- [ ] **Ignore client-supplied `recipient` on `POST /wp-json/contactus/v2/users`**
  - **Risk:** The browser sends `recipient` (`LEAD_RECIPIENT`) in `FormData` (`src/lib/lms.ts`). If the WordPress endpoint trusts this field, anyone can `POST` directly to send emails to arbitrary addresses.
  - **Action:** Hardcode the lead destination inbox on the WordPress server and ignore client-supplied `recipient`.

---

## 2. High — Public Write Endpoints & Session Storage

- [ ] **Rate-limit & protect public `POST` endpoints**
  - Endpoints:
    - `POST /wp-json/contactus/v2/users` (`src/lib/lms.ts`)
    - `POST /wp-json/contact-bussiness/v2/users` (`src/lib/lms.ts`)
    - `POST /wp-json/custom-forminator/v1/submit-form/10998` (accepts CV/file uploads, `src/lib/lms.ts`)
    - `POST /wp-json/qacademy-auth/v1/login` & `/register` (`src/lib/auth.ts`)
    - `POST /wp-json/lmscourses/v2/checkout` & `checkout-razorpay` (`src/lib/cart.ts`)
  - **Action:** Enforce server-side rate limiting, bot/spam protection, and strict MIME/file-size/extension validation on Forminator uploads.

- [ ] **WooCommerce cart session cookies in `localStorage`**
  - **Risk:** `src/lib/cart.ts` stores WooCommerce session cookies in `localStorage` (`qa-cart`) and buyer order metadata in `qa-last-order`. Any XSS on the origin could read `qa-cart`.
  - **Action:** Long-term, move WooCommerce cart sessions to `HttpOnly` cookies on the LMS; in the meantime, keep strict HTML sanitization and CSP/XSS hygiene on the frontend.

---

## 3. Pre-Launch Configuration & Deployment Checks

- [ ] **Confirm `LMS_BLOG_HOST`** (`shared/context.mjs`)
  - Currently `https://learnqacdstg.wpenginepowered.com`. Confirm with the LMS team whether this remains the live blog source or should move to a dedicated production host.

- [ ] **Confirm `LEAD_RECIPIENT`** (`src/lib/lms.ts`)
  - Currently `renz.pangco@msmunify.com` (`CONFIRM the inbox before launch`).

- [ ] **Remove staging `noindex` header before PROD** (`vercel.json` / Nginx)
  - `vercel.json` currently sets `X-Robots-Tag: noindex, nofollow` on all routes. Ensure production removes this header so public pages can be indexed.

- [ ] **Verify clean CI build (`npm run lint` + `npm run build`)**
  - Run `npm run lint` and `npm run build` in CI or an environment with `node_modules` installed before promoting to production.

---

## 4. Already Hardened in This Repository

- **Account auth (`src/lib/auth.ts`):** Uses cookie-based session auth (`credentials: 'include'`) instead of `localStorage` `user_id`.
- **Stripe checkout (`src/lib/cart.ts`, `src/pages/Cart.tsx`):** Validates `https://checkout.stripe.com` before redirect and verifies `get-checkout-session` + `payment` status before clearing the cart or showing enrolment confirmation.
- **Analytics consent (`src/lib/analytics.ts`):** Gates `window.dataLayer` event queuing behind cookie consent.
- **XSS / URL hygiene (`src/lib/blog.ts`, `shared/blog.mjs`, `shared/reviews.mjs`):** Sanitizes both build-time and live `/api/blog` HTML, anchors legacy domain rewrites, and enforces `http(s)://` on scraped review avatars.
- **Serverless & prerender hardening (`api/*.mjs`, `scripts/prerender.mjs`):** Removed internal `detail` strings from `502` responses, disabled `404` edge caching on `/api/blog`, and bound `prerender.mjs` to `127.0.0.1` with path-traversal protection.
