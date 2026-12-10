# Q Academy Canada

Website rebuild for [Q Academy Canada](https://qacademy.ca), built with React, TypeScript, Vite, and Tailwind CSS.

## Tech Stack

- **Framework:** React 19, TypeScript, React Router v7
- **Build & Tooling:** Vite 8, Tailwind CSS v4, Oxlint, Node.js `24.x`
- **UI & Media:** Motion, Phosphor Icons, Geist Variable font
- **Hosting & Data:** Vercel (`api/` serverless functions + SPA rewrites/redirects + optional Playwright prerendering)

## Getting Started

```bash
npm install
npm run dev
```

During local development, Vite serves `/api/catalog` via a local middleware (`vite.config.ts`) and falls back to the bundled snapshot in `src/data/generated/`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check (`tsc -b`) and build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` across the repository |
| `npm run data` | Fetch live LMS catalog, blog, and review data into `src/data/generated/`, `docs/price-review.csv`, and `public/sitemap.xml` (`--offline` reads from `rip/`) |
| `npm run build:artifact` | Build a single-file self-contained preview into `dist-artifact/` |

## Project Structure

- `src/pages/` — Route pages (Home, Courses, Subject, Course, CIRO, Corporate, Blog, Careers, Cart/Checkout, Legal, etc.)
- `src/components/` — Shared UI components (`Navbar`, `Footer`, `AskQ`, `EnquiryForm`, `ApplicationForm`, `Reviews`, etc.)
- `src/lib/` — Client utilities for live LMS catalog/blog/reviews hydration, cart, analytics, and metadata
- `src/data/` — Static site data (`ciro.ts`, `exams.ts`, `legal.ts`, `people.ts`, `site.ts`) and `generated/` fallback snapshots
- `api/` — Vercel serverless endpoints (`catalog.mjs`, `blog.mjs`, `reviews.mjs`)
- `shared/` — Shared LMS curation and helper modules used by both `api/` and `scripts/`
- `scripts/` — Build & data scripts (`snapshot.mjs`, `prerender.mjs`, `inline-artifact.mjs`)
- `docs/` — LMS API specification (`lms-api.md`), field mapping (`lms-field-map.md`), sample payloads, and project notes

## Deployment

Configured for Vercel in `vercel.json`:

- **Build command:** `npm run build && node scripts/prerender.mjs` (prerenders routes from `public/sitemap.xml` when local Chromium is available via `playwright-core`, otherwise skips and runs as an SPA).
- **Routing:** Legacy `/course/*` URLs redirect permanently to `/courses/*`; dynamic routes rewrite to `/index.html`.
- **Staging:** Currently sets `X-Robots-Tag: noindex, nofollow` on all responses.
