# Gita Perfume Bottle — website

Bilingual (Indonesian / English) catalog site for a perfume bottle supplier in Jakarta.
Prices, stock, orders and pre-orders go through WhatsApp.

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · plain CSS · deployed on Vercel.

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

- `app/[lang]/` — pages under `/id/...` and `/en/...`: home, `catalog`, `catalog/[category]`, `products/[slug]`,
  `panduan`, `panduan/[slug]`, `about`, `contact`
- `proxy.ts` — sends `/` and unprefixed links to the visitor's language (switch cookie → browser language → Indonesian)
- `lib/site.ts` — business info: name, phone, WhatsApp, address, opening hours
- `lib/products.ts` — categories and products · `lib/guides.ts` — guide articles · `lib/dictionaries.ts` — UI copy
- `components/` — UI components
- `docs/adr/` — architecture decisions · `docs/plans/` — work plans · `docs/audit/` — audit reports
- `docs/PHOTO-GUIDE.md` — how photos are picked up from `public/images/`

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
