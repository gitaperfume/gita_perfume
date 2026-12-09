# Gita Perfume Bottle — website

Bilingual (Indonesian / English) catalog site for a perfume bottle supplier in Jakarta.
Prices, stock, orders and pre-orders go through WhatsApp.

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 + shadcn/ui · deployed on Vercel.

## Requirements

Node.js 22.13+ (see `.nvmrc`) and npm.

## Getting started

    npm ci
    cp .env.example .env.local   # optional, see Environment variables
    npm run dev                  # http://localhost:3000

## Scripts

| Script                            | What it does                 |
| --------------------------------- | ---------------------------- |
| `npm run dev`                     | Development server           |
| `npm run build` / `npm start`     | Production build / serve it  |
| `npm run lint`                    | ESLint                       |
| `npm run typecheck`               | Route types + `tsc --noEmit` |
| `npm test`                        | Vitest (unit and data tests) |
| `npm run format` / `format:check` | Prettier                     |

CI runs typecheck, lint, format check, tests and build on every pull request.

## Where things live

- `app/(store)/[lang]/` — public pages under `/id/...` and `/en/...` (the route group does not appear in URLs)
- `features/<feature>/` — everything one feature owns: `components/`, `data/` (types, repository, seed, cached
  `index.ts`) and `lib.ts`. Features: `catalog`, `guides`, `enquiry` (WhatsApp quote flow), `company`
- `components/` — shared UI: header, footer, breadcrumbs, FAQ, JSON-LD; `components/ui/` — shadcn/ui components
- `lib/` — cross-cutting: i18n, dictionaries, site info, opening hours, fonts, media (photos)
- `proxy.ts` — language redirect (skips `/admin` and `/api`)
- `docs/adr/` — architecture decisions · `docs/plans/` — work plans · `docs/audit/` — audit reports
- `docs/PHOTO-GUIDE.md` — how photos are picked up from `public/images/`

Pages read data only through `@/features/<feature>/data`. Today the data lives in `seed.ts` files (read-only,
edited in code); a database can replace it behind the same functions (ADR 0003).

## Styling

Tailwind CSS v4 classes in the JSX, plus a few shadcn/ui components (ADR 0007). `app/globals.css` holds only the
theme, a little base styling and the photo effects.

- **Theme tokens** (`@theme` in `app/globals.css`): colours `cream`, `surface`, `tint`, `ink`, `ink-muted`,
  `line`, `gold`, `gold-soft`, `gold-light`, `dark`, `whatsapp`, `shopee` (`bg-cream`, `text-ink`,
  `border-line`, …); fonts `font-serif` (Cormorant Garamond) and `font-sans` (Jost); `rounded-card`,
  `max-w-site`, `px-gutter`, `shadow-card`. Breakpoints follow the old layout and are used as `max-*`:
  `max-sm:` ≤640px, `max-md:` ≤860px, `max-lg:` ≤1024px, `max-nav:` ≤1100px (menu button instead of the full menu).
- **shadcn variables** (`:root` in `app/globals.css`) use the same Gita colours, so new shadcn components match
  the site instead of the shadcn defaults.
- **Photo effects** are custom utilities: `photo-grade` (warm grade, on the `<img>`), `photo-wash` (cream wash,
  on the frame), `product-shot` (product photo on a cream card) and `photo-bronze`.
- **Repeated patterns** (container, section spacing, eyebrow, lead, chips, button looks) are class lists in
  `lib/styles.ts`. Combine and override them with `cn()` from `lib/utils.ts` in Server Components. Client
  Components use plain strings, so `cn()` is not shipped to the browser.

Adding a shadcn component: `npx shadcn@latest add <name>` (settings in `components.json`). It lands in
`components/ui/`; then restyle it with the tokens above, drop `"use client"` if it has no interaction, and check
that it does not bring JavaScript the page does not need. The CLI may also edit `app/globals.css` and
`package.json`: keep only what the component really needs.

## Rendering

Public pages are prerendered and served from the CDN; Cache Components (`'use cache'`, `cacheTag`) keep them
fresh per item. See `docs/adr/0005-rendering-dengan-cache-components.md`.

## Environment variables

- `NEXT_PUBLIC_SITE_URL` — live domain (defaults to the Vercel production URL)
- `NEXT_PUBLIC_ALLOW_INDEXING` — set to `0` to hide production from search engines. Previews and local dev are
  always `noindex`.

## SEO

Per-page title, description and canonical; hreflang alternates; Open Graph + generated OG image; `sitemap.xml`
and `robots.txt`; JSON-LD (Store, WebSite, BreadcrumbList, ItemList, Article, FAQPage).

## Before launch

- Confirm with the client the items listed in `docs/audit/2026-12-02-audit-repo.md` (H4): opening hours,
  founding year, numbers and claims, product data
- Set `NEXT_PUBLIC_SITE_URL` and submit `sitemap.xml` in Google Search Console
