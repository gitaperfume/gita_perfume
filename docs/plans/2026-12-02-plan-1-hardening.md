# Plan 1: Hardening

**Tanggal:** 2026-12-02

**Tujuan:** Menutup temuan audit prioritas tinggi dan sedang, lalu memasang perkakas engineering standar (lint,
format, test, CI), sambil upgrade ke Next.js 16 dengan Cache Components, tanpa mengubah tampilan maupun URL.

**Pendekatan:** Satu branch `chore/hardening` dan satu PR, dengan satu commit per task supaya mudah di-review.
Test dipasang paling awal (Task 1) agar setiap perubahan berikutnya punya jaring pengaman. Task 1–10 dan 13–16
sudah dicoba di salinan repo dan hasilnya tercatat di setiap task. Task 11–12 belum dicoba, jadi langkah
verifikasinya perlu diikuti dengan teliti.

**Referensi:** [Audit](../audit/2026-12-02-audit-repo.md) · ADR [0001](../adr/0001-upgrade-ke-nextjs-16.md),
[0002](../adr/0002-hapus-static-export.md), [0005](../adr/0005-rendering-dengan-cache-components.md)

## Ketentuan umum

- Node.js `^22.13.0`. Semua perintah dijalankan dari root repo di Git Bash.
- Versi dipasang persis (`npm i -E`): `next@16.4.6`, `react@19.3.1`, `react-dom@19.3.1`, `@types/react@19.3.3`,
  `@types/react-dom@19.3.0`, `eslint@9.39.5`, `eslint-config-next@16.4.6`, `vitest@5.1.2`, `prettier@3.10.1`.
  `typescript@5.9.2` tetap.
- Setiap task selesai kalau `npm test`, `npm run typecheck`, dan `npm run build` lolos (`npm run lint` mulai
  Task 4).
- URL, tampilan, dan teks halaman tidak berubah, kecuali yang memang disebut di task.

## Peta temuan audit → task

| Task | Isi | Temuan audit |
|---|---|---|
| 1 | Vitest + test karakterisasi | M1 |
| 2 | Upgrade Next 16, `middleware` → `proxy` | H1 |
| 3 | `next/font` | M5 |
| 4 | ESLint + perbaikan aturan hooks | H3 |
| 5 | Menu mobile menutup otomatis | H2 |
| 6 | JSON-LD: escape `<` dan hapus blok `Product` | L1, M4 |
| 7 | Jam buka satu sumber | L2, H4 |
| 8 | Hapus static export + security headers | M3, ADR 0002 |
| 9 | Cache Components | ADR 0005 |
| 10 | `error.tsx` dan `global-error.tsx` | L3 |
| 11 | Kontras warna, logo `next/image`, urutan heading | M6, M7, L8 |
| 12 | Kerapian: contoh testimoni, teks hardcode, helper duplikat | L4–L7 |
| 13 | `.env.example`, `.nvmrc`, `engines` | — |
| 14 | Prettier | — |
| 15 | CI GitHub Actions | M2 |
| 16 | README, verifikasi akhir, PR | L10 |

---

### Task 0: Persiapan

- [ ] **Langkah 1: Buat branch dari `main` terbaru**

```bash
git checkout main && git pull
git checkout -b chore/hardening
npm ci
```

- [ ] **Langkah 2: Catat kondisi awal**

```bash
npx tsc --noEmit && npx next build
```

Hasil yang diharapkan: tidak ada error TypeScript, dan build selesai dengan `Generating static pages (465/465)`.

---

### Task 1: Vitest dan test karakterisasi

Test ini mengunci perilaku yang sudah benar sekarang, sehingga langsung lolos. Fungsinya sebagai jaring pengaman
untuk task-task berikutnya.

**File:**
- Ubah: `package.json` (script `test`, `test:watch`)
- Buat: `vitest.config.mts`, `test/server-only.ts`, `lib/i18n.test.ts`, `lib/guides.test.ts`,
  `lib/products.test.ts`, `lib/images.test.ts`

- [ ] **Langkah 1: Pasang Vitest**

```bash
npm i -D -E vitest@5.1.2
```

Tambahkan di `scripts` pada `package.json`:

```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Langkah 2: Buat `vitest.config.mts`**

```ts
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./", import.meta.url)),
      "server-only": fileURLToPath(new URL("./test/server-only.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["**/*.test.ts"],
    exclude: ["node_modules/**", ".next/**"],
  },
});
```

- [ ] **Langkah 3: Buat `test/server-only.ts`**

```ts
// Stand-in for the "server-only" package under Vitest. The real package throws when imported
// outside a React Server Components build, which is exactly what a unit test is.
export {};
```

- [ ] **Langkah 4: Buat `lib/i18n.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { alternates, href, isLang, langFromAcceptLanguage } from "./i18n";

describe("isLang", () => {
  it("accepts only the site languages", () => {
    expect(isLang("id")).toBe(true);
    expect(isLang("en")).toBe(true);
    expect(isLang("fr")).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });
});

describe("href", () => {
  it("prefixes the language", () => {
    expect(href("id", "/")).toBe("/id");
    expect(href("en", "/catalog")).toBe("/en/catalog");
    expect(href("id", "/products/adg-doff")).toBe("/id/products/adg-doff");
  });
});

describe("alternates", () => {
  it("points x-default at / for the home page", () => {
    expect(alternates("en", "/")).toEqual({
      canonical: "/en",
      languages: { id: "/id", en: "/en", "x-default": "/" },
    });
  });

  it("points x-default at the Indonesian page elsewhere", () => {
    expect(alternates("en", "/catalog")).toEqual({
      canonical: "/en/catalog",
      languages: { id: "/id/catalog", en: "/en/catalog", "x-default": "/id/catalog" },
    });
  });
});

describe("langFromAcceptLanguage", () => {
  it.each([
    [null, "id"],
    ["", "id"],
    ["en-US,en;q=0.9,id;q=0.8", "en"],
    ["id-ID,id;q=0.9,en;q=0.8", "id"],
    ["ms-MY", "id"],
    ["in", "id"],
    ["fr-FR,de;q=0.9", "id"],
    ["id;q=0.5,en;q=0.8", "en"],
    ["en;q=0,id;q=0.5", "id"],
  ])("%j -> %s", (header, expected) => {
    expect(langFromAcceptLanguage(header)).toBe(expected);
  });
});
```

- [ ] **Langkah 5: Buat `lib/guides.test.ts`**

Test ini juga memastikan setiap link `[teks](/path)` di artikel panduan mengarah ke halaman yang benar-benar ada.

```ts
import { describe, expect, it } from "vitest";
import { anchor, formatDate, guides, plain, type GuideText } from "./guides";
import { categories, products, sizePages } from "./products";

describe("plain", () => {
  it("removes bold and link markup", () => {
    expect(plain("**Botol** kaca, lihat [katalog](/catalog).")).toBe("Botol kaca, lihat katalog.");
  });
});

describe("anchor", () => {
  it("turns a heading into a URL fragment", () => {
    expect(anchor("Pilih ukuran botol")).toBe("pilih-ukuran-botol");
    expect(anchor("Botol 30 ml & 50 ml?")).toBe("botol-30-ml-50-ml");
  });
});

describe("formatDate", () => {
  it("formats per language in UTC", () => {
    expect(formatDate("2026-11-23", "id")).toBe("23 November 2026");
    expect(formatDate("2026-11-23", "en")).toBe("November 23, 2026");
  });
});

// Every page path a guide may link to (without the /id or /en prefix).
const sitePaths = new Set<string>([
  "/",
  "/catalog",
  "/about",
  "/contact",
  "/panduan",
  ...guides.map((g) => `/panduan/${g.slug}`),
  ...categories.map((c) => `/catalog/${c.slug}`),
  ...sizePages.map((s) => `/catalog/${s.slug}`),
  ...products.map((p) => `/products/${p.slug}`),
]);

/** All text of one language version of a guide, where [text](/path) links can appear. */
function texts(t: GuideText): string[] {
  return [
    t.intro,
    ...t.sections.flatMap((s) => [...(s.p ?? []), ...(s.list ?? []), ...(s.after ?? []), ...(s.table ?? []).flat()]),
    ...t.faq.map((f) => f.a),
  ];
}

describe("guides data", () => {
  it("has unique slugs", () => {
    const slugs = guides.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(guides.map((g) => [g.slug, g] as const))("%s links only to pages that exist", (_slug, g) => {
    const links = [...texts(g.id), ...texts(g.en)].flatMap((s) => [...s.matchAll(/\]\((\/[^)#]*)/g)].map((m) => m[1]));
    const broken = [...links, ...g.catalog].filter((p) => !sitePaths.has(p));
    expect(broken).toEqual([]);
  });
});
```

- [ ] **Langkah 6: Buat `lib/products.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { getCategories, getProducts } from "./products";

describe.each(["id", "en"] as const)("catalog data (%s)", (lang) => {
  const categories = getCategories(lang);
  const products = getProducts(lang);

  it("has unique category slugs", () => {
    const slugs = categories.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has unique product slugs", () => {
    const slugs = products.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("puts every product in a category that exists", () => {
    const known = new Set(categories.map((c) => c.slug));
    expect(products.filter((p) => !known.has(p.category)).map((p) => p.slug)).toEqual([]);
  });

  it("gives every product at least one size", () => {
    expect(products.filter((p) => p.sizes.length === 0).map((p) => p.slug)).toEqual([]);
  });
});

it("has the same products in both languages", () => {
  const id = getProducts("id").map((p) => p.slug);
  const en = getProducts("en").map((p) => p.slug);
  expect(id).toEqual(en);
});
```

- [ ] **Langkah 7: Buat `lib/images.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { captionFromFile } from "./images";

describe("captionFromFile", () => {
  it("drops the number prefix and extension, capitalises lowercase names", () => {
    expect(captionFromFile("/images/facility/02-screen-printing.jpg")).toBe("Screen printing");
  });

  it("keeps the file's own capitals", () => {
    expect(captionFromFile("/images/clients/03-ZF-Parfume.png")).toBe("ZF Parfume");
  });
});
```

- [ ] **Langkah 8: Jalankan test**

```bash
npm test
```

Hasil yang diharapkan: `Test Files 4 passed (4)`, `Tests 33 passed (33)`.

- [ ] **Langkah 9: Pastikan test benar-benar mendeteksi kesalahan**

Ubah sementara satu slug di `lib/products.ts` (misalnya `"adg-doff"` menjadi `"byredo-black"`), lalu jalankan
`npm test`. Test `has unique product slugs` harus gagal. Kembalikan perubahannya.

- [ ] **Langkah 10: Commit**

```bash
git add package.json package-lock.json vitest.config.mts test lib/*.test.ts
git commit -m "test: add Vitest with tests for i18n, guides, catalog data and images"
```

---

### Task 2: Upgrade ke Next.js 16 dan `middleware` → `proxy`

**File:**
- Buat: `proxy.test.ts`
- Pindah: `middleware.ts` → `proxy.ts`
- Ubah: `package.json`, `app/[lang]/layout.tsx`

- [ ] **Langkah 1: Tulis test untuk `proxy` (akan gagal)**

Buat `proxy.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "./proxy";

const req = (path: string, headers: Record<string, string> = {}) =>
  new NextRequest(new URL(path, "http://localhost"), { headers });

describe("proxy", () => {
  it("lets language-prefixed paths through", () => {
    const res = proxy(req("/en/catalog"));
    expect(res.headers.get("location")).toBeNull();
  });

  it("sends / to Indonesian when the browser asks for nothing", () => {
    const res = proxy(req("/"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost/id");
  });

  it("follows the browser language and keeps path and query", () => {
    const res = proxy(req("/catalog?q=30ml", { "accept-language": "en-US,en;q=0.9" }));
    expect(res.headers.get("location")).toBe("http://localhost/en/catalog?q=30ml");
    expect(res.headers.get("vary")).toBe("Accept-Language, Cookie");
  });

  it("prefers the language saved by the switch over the browser", () => {
    const res = proxy(req("/about", { "accept-language": "en", cookie: "NEXT_LOCALE=id" }));
    expect(res.headers.get("location")).toBe("http://localhost/id/about");
  });
});
```

```bash
npm test
```

Hasil yang diharapkan: `proxy.test.ts` gagal karena `./proxy` belum ada.

- [ ] **Langkah 2: Ganti nama file dan fungsi**

```bash
git mv middleware.ts proxy.ts
```

Di `proxy.ts`, ubah:

```ts
export function middleware(req: NextRequest) {
```

menjadi:

```ts
export function proxy(req: NextRequest) {
```

- [ ] **Langkah 3: Pasang Next 16 dan React terbaru**

```bash
npm i -E next@16.4.6 react@19.3.1 react-dom@19.3.1
npm i -D -E @types/react@19.3.3 @types/react-dom@19.3.0
```

- [ ] **Langkah 4: Pertahankan perilaku smooth scroll**

Next 16 tidak lagi menimpa `scroll-behavior: smooth` saat berpindah halaman. Agar perilakunya tetap seperti
sekarang, di `app/[lang]/layout.tsx` ubah:

```tsx
    <html lang={lang}>
```

menjadi:

```tsx
    <html lang={lang} data-scroll-behavior="smooth">
```

- [ ] **Langkah 5: Tambah script `typecheck`**

Di `scripts` pada `package.json`:

```json
"typecheck": "next typegen && tsc --noEmit"
```

Script `lint` (`next lint`) tidak berjalan lagi di Next 16. Script ini diganti di Task 4.

- [ ] **Langkah 6: Verifikasi**

```bash
npm test && npm run typecheck && npx next build && npm audit
```

Hasil yang diharapkan:
- `Tests 37 passed (37)`.
- Build berhasil, dan di daftar route muncul `ƒ Proxy (Middleware)`.
- `npm audit`: `found 0 vulnerabilities`.

- [ ] **Langkah 7: Commit**

```bash
git add -A
git commit -m "chore: upgrade to Next.js 16.4.6 and rename middleware to proxy"
```

---

### Task 3: Font dengan `next/font`

Font Cormorant Garamond dan Jost dimuat dari Google Fonts lewat `<link>`, sehingga render tertahan sekitar
1,8 detik. Dengan `next/font`, font di-host sendiri saat build.

**File:**
- Buat: `lib/fonts.ts`
- Ubah: `app/[lang]/layout.tsx`, `app/globals.css`

- [ ] **Langkah 1: Buat `lib/fonts.ts`**

```ts
import { Cormorant_Garamond, Jost } from "next/font/google";

// Self-hosted at build time by next/font: no request to Google from the visitor's browser,
// no layout shift. The CSS variables are used by --serif / --sans in app/globals.css.
export const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-serif",
});

export const sans = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-sans",
});
```

- [ ] **Langkah 2: Ubah `app/[lang]/layout.tsx`**

Tambahkan import setelah `import "../globals.css";`:

```tsx
import { sans, serif } from "@/lib/fonts";
```

Hapus seluruh blok ini:

```tsx
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&family=Jost:wght@400;500;600&display=swap"
        />
      </head>
```

Ubah tag `<html>`:

```tsx
    <html lang={lang} className={`${serif.variable} ${sans.variable}`} data-scroll-behavior="smooth">
```

- [ ] **Langkah 3: Ubah variabel font di `app/globals.css`**

```css
  --serif: "Cormorant Garamond", Georgia, "Times New Roman", serif;
  --sans: "Jost", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
```

menjadi:

```css
  --serif: var(--font-serif), Georgia, "Times New Roman", serif;
  --sans: var(--font-sans), system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
```

- [ ] **Langkah 4: Verifikasi**

```bash
npm test && npm run typecheck && npx next build && npx next start -p 3917
```

Di terminal lain:

```bash
curl -s http://localhost:3917/id | grep -c "fonts.googleapis"        # harus 0
curl -s http://localhost:3917/id | grep -o '/_next/static/media/[^"]*\.woff2' | head -2   # ada file .woff2
```

Buka `http://localhost:3917/id` di browser dan pastikan judul tetap memakai font serif (Cormorant) dan teks memakai
Jost. Hentikan server.

- [ ] **Langkah 5: Commit**

```bash
git add lib/fonts.ts app/globals.css "app/[lang]/layout.tsx"
git commit -m "perf: self-host fonts with next/font"
```

---

### Task 4: ESLint dan perbaikan aturan React hooks

**File:**
- Buat: `eslint.config.mjs`
- Ubah: `package.json`, `lib/i18n.ts`, `lib/i18n.test.ts`, `components/LangSwitch.tsx`,
  `components/CatalogSearch.tsx`

- [ ] **Langkah 1: Pasang ESLint**

```bash
npm i -D -E eslint@9.39.5 eslint-config-next@16.4.6
```

Buat `eslint.config.mjs`:

```js
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);
```

Ganti script `lint` di `package.json`:

```json
"lint": "eslint ."
```

- [ ] **Langkah 2: Jalankan lint (akan gagal)**

```bash
npm run lint
```

Hasil yang diharapkan: 2 error.
- `components/CatalogSearch.tsx`: `react-hooks/set-state-in-effect`
- `components/LangSwitch.tsx`: `react-hooks/immutability` (penulisan `document.cookie`)

- [ ] **Langkah 3: Tulis test untuk `rememberLang` (akan gagal)**

Di `lib/i18n.test.ts`, ubah import paling atas menjadi:

```ts
import { afterEach, describe, expect, it, vi } from "vitest";
import { alternates, href, isLang, langFromAcceptLanguage, rememberLang } from "./i18n";
```

Tambahkan di akhir file:

```ts
describe("rememberLang", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("writes the NEXT_LOCALE cookie for a year", () => {
    const doc = { cookie: "" };
    vi.stubGlobal("document", doc);
    rememberLang("en");
    expect(doc.cookie).toBe("NEXT_LOCALE=en; path=/; max-age=31536000; samesite=lax");
  });
});
```

```bash
npm test
```

Hasil yang diharapkan: gagal karena `rememberLang` belum diekspor.

- [ ] **Langkah 4: Tambahkan `rememberLang` di akhir `lib/i18n.ts`**

```ts
/** Remembers a language picked with the switch (browser only), so "/" opens in it next time. */
export function rememberLang(lang: Lang) {
  document.cookie = `${LOCALE_COOKIE}=${lang}; path=/; max-age=31536000; samesite=lax`;
}
```

- [ ] **Langkah 5: Pakai `rememberLang` di `components/LangSwitch.tsx`**

Ubah import:

```tsx
import { langLabel, locales, rememberLang, type Lang } from "@/lib/i18n";
```

Hapus fungsi lokal ini:

```tsx
  const remember = (l: Lang) => {
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  };
```

Lalu ubah `onClick={() => remember(l)}` menjadi `onClick={() => rememberLang(l)}`.

- [ ] **Langkah 6: Ganti isi `components/CatalogSearch.tsx`**

Pemfilteran dipindah dari `useEffect` ke handler `onChange`. Perilakunya sama, karena jumlah awal sudah dirender
di server.

```tsx
"use client";

import { useRef, useState } from "react";

/**
 * Search box for the catalog. Filters the product cards already on the page (each card carries a
 * data-search string with its name, catalog code, sizes, category and finishes in both languages),
 * so it needs no server and the full list still shows without JavaScript.
 * Every word typed must match; "30ml" and "30 ml" both work.
 *
 * Filtering runs in the change handler (not an effect): the cards are server-rendered DOM, so
 * hiding them is a side effect of the user's typing, and the empty-result message is set in the
 * same event.
 */
export default function CatalogSearch({ label, placeholder, countLabel, noResults }: {
  label: string;
  placeholder: string;
  countLabel: { one: string; many: string };
  noResults: string;
}) {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  function filter(value: string) {
    setQ(value);
    const scope = ref.current?.closest("section") ?? document;
    const cards = Array.from(scope.querySelectorAll<HTMLElement>("[data-search]"));
    const words = value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const card of cards) {
      const hay = card.dataset.search!.toLowerCase();
      const squashed = hay.replace(/\s+/g, "");
      const hit = words.every((w) => hay.includes(w) || squashed.includes(w));
      card.hidden = !hit;
      if (hit) n++;
    }
    setShown(words.length ? n : null);
    const count = scope.querySelector<HTMLElement>(".result-count");
    if (count) count.textContent = (n === 1 ? countLabel.one : countLabel.many).replace("{n}", String(n));
  }

  return (
    <div className="catalog-search" ref={ref}>
      <label className="sr-only" htmlFor="catalog-q">{label}</label>
      <input
        id="catalog-q"
        type="search"
        value={q}
        onChange={(e) => filter(e.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="search"
      />
      {shown === 0 && <p className="muted catalog-empty" role="status">{noResults}</p>}
    </div>
  );
}
```

- [ ] **Langkah 7: Verifikasi**

```bash
npm run lint && npm test && npm run typecheck && npx next build
```

Hasil yang diharapkan: lint tanpa error dan warning, `Tests 38 passed (38)`, build berhasil.

Cek manual dengan `npx next dev`:
- Di `/id/catalog`, ketik `30ml`: kartu terfilter dan jumlah produk berubah. Ketik `zzz`: muncul pesan "tidak
  ditemukan".
- Klik `EN` di pengalih bahasa, lalu buka `/`: harus diarahkan ke `/en`.

- [ ] **Langkah 8: Commit**

```bash
git add -A
git commit -m "chore: add ESLint flat config and fix React hooks rule violations"
```

---

### Task 5: Menu mobile menutup otomatis setelah pindah halaman

**File:**
- Buat: `components/MobileMenu.tsx`
- Ubah: `components/Header.tsx`

- [ ] **Langkah 1: Buat `components/MobileMenu.tsx`**

```tsx
"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Mobile menu built on <details>, so it still opens without JavaScript. The header stays mounted
 * across client-side navigation, which would leave the menu open over the next page; this closes
 * it whenever the path changes.
 */
export default function MobileMenu({ label, children }: { label: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  return (
    <details ref={ref} className="nav-mobile">
      <summary aria-label={label}>
        <span />
        <span />
        <span />
      </summary>
      {children}
    </details>
  );
}
```

- [ ] **Langkah 2: Pakai di `components/Header.tsx`**

Tambahkan import setelah `import LangSwitch from "./LangSwitch";`:

```tsx
import MobileMenu from "./MobileMenu";
```

Ganti blok:

```tsx
          {/* No-JS mobile menu */}
          <details className="nav-mobile">
            <summary aria-label={c.openMenu}>
              <span /><span /><span />
            </summary>
            <nav aria-label={c.mobileNav}>
              {nav.map((n) => (
                <Link key={n.href} href={n.href}>{n.label}</Link>
              ))}
              <a className="btn" href={waLink(t.wa.quote)} target="_blank" rel="noopener">{c.getQuoteWa}</a>
            </nav>
          </details>
```

menjadi:

```tsx
          {/* Opens without JavaScript; closes itself after navigation */}
          <MobileMenu label={c.openMenu}>
            <nav aria-label={c.mobileNav}>
              {nav.map((n) => (
                <Link key={n.href} href={n.href}>{n.label}</Link>
              ))}
              <a className="btn" href={waLink(t.wa.quote)} target="_blank" rel="noopener">{c.getQuoteWa}</a>
            </nav>
          </MobileMenu>
```

- [ ] **Langkah 3: Verifikasi di browser**

```bash
npm run lint && npx next build && npx next start -p 3917
```

Buka `http://localhost:3917/id` dengan layar HP (DevTools → device toolbar, 390×844):
1. Ketuk ikon menu, lalu menu terbuka.
2. Ketuk "Katalog". Halaman katalog terbuka **dan menu tertutup**.
3. Matikan JavaScript (DevTools → Settings → Disable JavaScript), lalu muat ulang. Menu tetap bisa dibuka.

Uji yang sama di salinan: `details.open` bernilai `false` setelah navigasi (sebelumnya `true`).

- [ ] **Langkah 4: Commit**

```bash
git add components/MobileMenu.tsx components/Header.tsx
git commit -m "fix: close the mobile menu after navigating to another page"
```

---

### Task 6: JSON-LD, escape `<` dan hapus blok `Product`

Blok JSON-LD `Product` dihapus karena tanpa harga (`offers`), Google menilainya tidak valid untuk ±414 halaman.
Ini **tidak** mengubah type `Product` di kode. Blok ditambahkan lagi kalau suatu saat harga tampil di web.

**File:**
- Buat: `lib/jsonld.ts`, `lib/jsonld.test.ts`
- Ubah: `components/JsonLd.tsx`, `app/[lang]/products/[slug]/page.tsx`

- [ ] **Langkah 1: Tulis test (akan gagal)**

`lib/jsonld.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "./jsonld";

describe("serializeJsonLd", () => {
  it("cannot close the script tag early", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(out).not.toContain("<");
  });

  it("stays valid JSON with the same data", () => {
    const data = { "@type": "Store", name: "a < b", nested: { list: ["<x>"] } };
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});
```

```bash
npm test
```

Hasil yang diharapkan: gagal karena `./jsonld` belum ada.

- [ ] **Langkah 2: Buat `lib/jsonld.ts`**

Perhatikan: di string pengganti tertulis **dua** backslash (`"\\u003c"`).

```ts
/**
 * JSON for a <script type="application/ld+json"> tag. "<" is escaped so a value containing
 * "</script>" can never close the tag early (the JSON stays valid: < parses back to "<").
 */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
```

- [ ] **Langkah 3: Ganti isi `components/JsonLd.tsx`**

```tsx
import { serializeJsonLd } from "@/lib/jsonld";

export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />;
}
```

- [ ] **Langkah 4: Hapus blok JSON-LD `Product` di `app/[lang]/products/[slug]/page.tsx`**

Hapus blok ini (di akhir komponen):

```tsx
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: productTitle(p, lang),
          sku: p.code,
          description: p.summary,
          category: cat.name,
          material: p.material,
          brand: { "@type": "Brand", name: site.name },
          url: `${site.url}${href(lang, `/products/${p.slug}`)}`,
          inLanguage: lang,
          ...(photos.length ? { image: photos.map((s) => `${site.url}${s}`) } : {}),
          // Phase 2: add image, offers (price / availability) once real data exists.
        }}
      />
```

Lalu rapikan import yang tidak terpakai lagi:

```tsx
import JsonLd from "@/components/JsonLd";      // hapus baris ini
import { site, waLink } from "@/lib/site";     // ubah menjadi: import { waLink } from "@/lib/site";
```

`BreadcrumbList` tetap terpasang lewat komponen `Breadcrumbs`.

- [ ] **Langkah 5: Verifikasi**

```bash
npm test && npm run lint && npx next build && npx next start -p 3917
```

```bash
curl -s http://localhost:3917/id/products/adg-doff | grep -c '"@type":"Product"'        # harus 0
curl -s http://localhost:3917/id/products/adg-doff | grep -c '"@type":"BreadcrumbList"' # harus 1
```

- [ ] **Langkah 6: Commit**

```bash
git add -A
git commit -m "fix: escape JSON-LD output and drop Product schema without offers"
```

---

### Task 7: Jam buka dari satu sumber

Jam buka saat ini ditulis di 4 tempat. Setelah task ini, cukup diubah di `lib/site.ts`. Nilainya masih
placeholder dan menunggu konfirmasi klien (audit H4).

**File:**
- Buat: `lib/hours.ts`, `lib/hours.test.ts`
- Ubah: `lib/site.ts`, `lib/dictionaries.ts`, `app/[lang]/contact/page.tsx`, `components/Footer.tsx`,
  `components/Showroom.tsx`

- [ ] **Langkah 1: Tulis test (akan gagal)**

`lib/hours.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { hoursLabel, openingHoursSpec, type OpeningHours } from "./hours";

const h: OpeningHours = { from: "Mo", to: "Sa", opens: "08:00", closes: "17:00" };

describe("hoursLabel", () => {
  it("writes Indonesian days and dotted times", () => {
    expect(hoursLabel(h, "id")).toBe("Senin–Sabtu, 08.00–17.00 WIB");
  });

  it("writes English days and colon times", () => {
    expect(hoursLabel(h, "en")).toBe("Mon–Sat, 08:00–17:00 WIB");
  });
});

describe("openingHoursSpec", () => {
  it("uses the schema.org format", () => {
    expect(openingHoursSpec(h)).toBe("Mo-Sa 08:00-17:00");
  });
});
```

- [ ] **Langkah 2: Buat `lib/hours.ts`**

```ts
import type { Lang } from "./i18n";

/** schema.org day codes. */
export type DayCode = "Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su";

/** Opening hours as one range of days with the same times (Jakarta time, WIB). */
export type OpeningHours = { from: DayCode; to: DayCode; opens: string; closes: string };

const DAY: Record<Lang, Record<DayCode, string>> = {
  id: { Mo: "Senin", Tu: "Selasa", We: "Rabu", Th: "Kamis", Fr: "Jumat", Sa: "Sabtu", Su: "Minggu" },
  en: { Mo: "Mon", Tu: "Tue", We: "Wed", Th: "Thu", Fr: "Fri", Sa: "Sat", Su: "Sun" },
};

/** "Senin–Sabtu, 08.00–17.00 WIB" / "Mon–Sat, 08:00–17:00 WIB" (Indonesian writes times with a dot). */
export function hoursLabel(h: OpeningHours, lang: Lang): string {
  const time = (t: string) => (lang === "id" ? t.replace(":", ".") : t);
  return `${DAY[lang][h.from]}–${DAY[lang][h.to]}, ${time(h.opens)}–${time(h.closes)} WIB`;
}

/** schema.org openingHours text: "Mo-Sa 08:00-17:00". */
export function openingHoursSpec(h: OpeningHours): string {
  return `${h.from}-${h.to} ${h.opens}-${h.closes}`;
}
```

```bash
npm test
```

Hasil yang diharapkan: `hours.test.ts` lolos (3 test).

- [ ] **Langkah 3: Ubah `lib/site.ts`**

Tambahkan import di atas `import { href, type Lang } from "./i18n";`:

```ts
import { hoursLabel, openingHoursSpec, type OpeningHours } from "./hours";
```

Ganti:

```ts
  hours: "Mon–Sat, 08:00–17:00 WIB", // PLACEHOLDER
```

menjadi:

```ts
  // PLACEHOLDER: confirm with the client. The only place opening hours are written.
  hours: { from: "Mo", to: "Sa", opens: "08:00", closes: "17:00" } as OpeningHours,
```

Di `businessLd`, ganti:

```ts
    openingHours: "Mo-Sa 08:00-17:00", // PLACEHOLDER, same as site.hours
```

menjadi:

```ts
    openingHours: openingHoursSpec(site.hours),
```

Tambahkan di akhir file:

```ts
/** Opening hours as shown on the page, in the page language. */
export const hoursText = (lang: Lang) => hoursLabel(site.hours, lang);
```

- [ ] **Langkah 4: Hapus `hours` dari `lib/dictionaries.ts`**

Hapus dua baris ini (satu di objek `en`, satu di objek `id`):

```ts
  hours: "Mon–Sat, 08:00–17:00 WIB", // PLACEHOLDER
```

```ts
  hours: "Senin–Sabtu, 08.00–17.00 WIB", // PLACEHOLDER
```

- [ ] **Langkah 5: Ganti pemakaian di 3 file**

| File | Sebelum | Sesudah |
|---|---|---|
| `app/[lang]/contact/page.tsx` | `{t.hours}` | `{hoursText(lang)}` |
| `components/Footer.tsx` | `{d.hours}` | `{hoursText(lang)}` |
| `components/Showroom.tsx` | `s.aboutLead(site.address.city, t.hours)` | `s.aboutLead(site.address.city, hoursText(lang))` |

Tambahkan `hoursText` ke import `@/lib/site` di ketiga file, misalnya:

```tsx
import { hoursText, site, waLink, mapsEmbed, mapsLink } from "@/lib/site";   // contact/page.tsx
import { hoursText, navFor, site, waLink } from "@/lib/site";                // Footer.tsx
import { hoursText, site, waLink } from "@/lib/site";                        // Showroom.tsx
```

- [ ] **Langkah 6: Verifikasi**

```bash
npm test && npm run typecheck && npm run lint && npx next build && npx next start -p 3917
```

`npm run typecheck` memastikan tidak ada `t.hours` yang tertinggal, karena `hours` sudah tidak ada di type `Dict`.

```bash
curl -s http://localhost:3917/id/contact | grep -c "Senin–Sabtu, 08.00–17.00 WIB"   # minimal 1
curl -s http://localhost:3917/en/contact | grep -c "Mon–Sat, 08:00–17:00 WIB"       # minimal 1
curl -s http://localhost:3917/id | grep -c '"openingHours":"Mo-Sa 08:00-17:00"'    # 1
```

- [ ] **Langkah 7: Commit**

```bash
git add -A
git commit -m "refactor: keep opening hours in one place"
```

---

### Task 8: Hapus static export dan pasang security headers

**File:**
- Ubah: `next.config.mjs`, `app/[lang]/[...rest]/page.tsx`, `.gitignore`
- Hapus: `scripts/make-preview.mjs`

- [ ] **Langkah 1: Ganti isi `next.config.mjs`**

```js
// Security headers for every response. HSTS is not set here: Vercel already sends it for
// HTTPS domains. A Content-Security-Policy is a separate task (Google Maps embed, wa.me links).
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
```

- [ ] **Langkah 2: Ganti isi `app/[lang]/[...rest]/page.tsx`**

```tsx
import { notFound } from "next/navigation";

// Any unknown path under /id or /en shows the site's own 404 page (inside the normal header and footer).
export default function CatchAll() {
  notFound();
}
```

- [ ] **Langkah 3: Hapus skrip preview dan rapikan `.gitignore`**

```bash
git rm scripts/make-preview.mjs
```

Di `.gitignore`, hapus baris `out` dan `preview`.

- [ ] **Langkah 4: Verifikasi**

```bash
npm test && npm run lint && npx next build && npx next start -p 3917
```

```bash
curl -sI http://localhost:3917/id | grep -iE "x-frame|x-content|referrer|permissions|x-powered"
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3917/id/tidak/ada
```

Hasil yang diharapkan (sesuai uji di salinan):

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), browsing-topics=()
404
```

Tidak ada `X-Powered-By`. Peta Google di `/id/contact` tetap tampil (header ini hanya melarang situs **ini**
di-embed di situs lain).

- [ ] **Langkah 5: Commit**

```bash
git add -A
git commit -m "chore: remove static export and add security headers"
```

---

### Task 9: Cache Components

**File:**
- Ubah: `next.config.mjs`, `app/[lang]/catalog/[category]/page.tsx`, `app/[lang]/panduan/[slug]/page.tsx`,
  `app/[lang]/products/[slug]/page.tsx`, `app/sitemap.ts`, `app/robots.ts`, `app/opengraph-image.tsx`,
  `components/Footer.tsx`

- [ ] **Langkah 1: Aktifkan di `next.config.mjs`**

Tambahkan setelah `poweredByHeader: false,`:

```js
  // ADR 0005. partialPrefetching stays off so unknown slugs answer 404, not 200 (soft 404).
  cacheComponents: true,
  partialPrefetching: false,
```

- [ ] **Langkah 2: Jalankan build untuk melihat yang harus disesuaikan**

```bash
npx next build
```

Hasil yang diharapkan: gagal dengan `Route segment config "dynamicParams" is not compatible with
nextConfig.cacheComponents` (3 file) dan `"dynamic" is not compatible` (3 file).

- [ ] **Langkah 3: Hapus route segment config yang tidak kompatibel**

Hapus baris `export const dynamicParams = false;` di:
- `app/[lang]/catalog/[category]/page.tsx`
- `app/[lang]/panduan/[slug]/page.tsx`
- `app/[lang]/products/[slug]/page.tsx`

Hapus baris `export const dynamic = "force-static";` di:
- `app/sitemap.ts`
- `app/robots.ts`
- `app/opengraph-image.tsx`

- [ ] **Langkah 4: Cache tahun di footer**

Build berikutnya akan gagal dengan `Next.js encountered the unstable value new Date() while prerendering` di
`components/Footer.tsx`.

Tambahkan import di baris pertama `components/Footer.tsx`:

```tsx
import { cacheLife } from "next/cache";
```

Ganti:

```tsx
        <span>© {new Date().getFullYear()} {t.rights(site.name)}</span>
```

menjadi:

```tsx
        <span>© <CurrentYear /> {t.rights(site.name)}</span>
```

Tambahkan di akhir file:

```tsx
/** The year changes at runtime, so it is cached (refreshed daily) instead of fixed at build time. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
```

- [ ] **Langkah 5: Verifikasi**

```bash
npm test && npm run lint && npx next build && npx next start -p 3917
```

Hasil build yang diharapkan: baris `- Cache Components enabled`, dan `Generating static pages ... (479/479)`.

```bash
for u in /id/products/adg-doff /id/products/tidak-ada /en/catalog/tidak-ada /id/panduan/tidak-ada /id/catalog/30ml; do
  echo "$u -> $(curl -s -o /dev/null -w '%{http_code}' http://localhost:3917$u)"
done
```

Hasil yang diharapkan (sesuai uji di salinan):

```
/id/products/adg-doff -> 200
/id/products/tidak-ada -> 404
/en/catalog/tidak-ada -> 404
/id/panduan/tidak-ada -> 404
/id/catalog/30ml -> 200
```

Kalau URL yang tidak ada justru menghasilkan `200`, berarti `partialPrefetching` tidak bernilai `false`.

- [ ] **Langkah 6: Commit**

```bash
git add -A
git commit -m "feat: enable Cache Components"
```

---

### Task 10: Error boundary

**File:**
- Buat: `app/[lang]/error.tsx`, `app/global-error.tsx`

- [ ] **Langkah 1: Buat `app/[lang]/error.tsx`**

Di Next 16, prop pemulihan bernama `retry`, dan `error` bertipe `unknown`.

```tsx
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";

// Error boundaries are Client Components. The copy lives here (not in lib/dictionaries.ts)
// so the whole dictionary is not shipped to the browser for one message.
const copy: Record<Lang, { h: string; p: string; retry: string; home: string }> = {
  id: { h: "Terjadi kesalahan", p: "Halaman ini gagal dimuat. Silakan coba lagi.", retry: "Coba lagi", home: "Ke beranda" },
  en: { h: "Something went wrong", p: "This page failed to load. Please try again.", retry: "Try again", home: "Go to home" },
};

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const params = useParams<{ lang: string }>();
  const lang: Lang = isLang(params?.lang) ? params.lang : "id";
  const t = copy[lang];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="section">
      <div className="container narrow" style={{ textAlign: "center" }}>
        <h1>{t.h}</h1>
        <p className="lead">{t.p}</p>
        <button type="button" className="btn" onClick={() => retry()}>{t.retry}</button>{" "}
        <Link href={`/${lang}`} className="btn btn-ghost">{t.home}</Link>
      </div>
    </section>
  );
}
```

- [ ] **Langkah 2: Buat `app/global-error.tsx`**

```tsx
"use client";

import "./globals.css";
import { sans, serif } from "@/lib/fonts";

// Shown only when the root layout itself fails, so it renders its own <html> and <body>.
// The language is unknown here: Indonesian first, English underneath (like not-found.tsx).
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id" className={`${serif.variable} ${sans.variable}`}>
      <body>
        <title>Terjadi kesalahan | Gita Perfume Bottle</title>
        <section className="section">
          <div className="container narrow" style={{ textAlign: "center" }}>
            <h1>Terjadi kesalahan</h1>
            <p className="lead">
              Halaman gagal dimuat. Silakan coba lagi.
              <br />
              <span className="muted" lang="en">Something went wrong. Please try again.</span>
            </p>
            <button type="button" className="btn" onClick={() => retry()}>Coba lagi / Try again</button>
          </div>
        </section>
      </body>
    </html>
  );
}
```

- [ ] **Langkah 3: Uji manual**

Tambahkan sementara `throw new Error("test");` di awal komponen `app/[lang]/about/page.tsx`, jalankan
`npx next dev`, lalu buka `/id/about`. Halaman "Terjadi kesalahan" harus tampil di dalam header dan footer, dan
tombol "Coba lagi" berfungsi. **Hapus kembali** baris `throw` tersebut.

- [ ] **Langkah 4: Verifikasi dan commit**

```bash
npm run lint && npm run typecheck && npx next build
git add "app/[lang]/error.tsx" app/global-error.tsx
git commit -m "feat: add error boundaries"
```

---

### Task 11: Kontras warna, logo klien, dan urutan heading

> Task ini belum dicoba di salinan. Ikuti langkah verifikasi Lighthouse dengan teliti.

**File:**
- Ubah: `app/globals.css`, `components/ClientLogos.tsx`, `components/CatalogView.tsx`, `lib/dictionaries.ts`

- [ ] **Langkah 1: Gelapkan warna emas untuk teks**

Di `app/globals.css`, ubah `--gold: #8a6a3a;` menjadi:

```css
  --gold: #75582f; /* ≈5.3:1 on --bg, passes WCAG AA for small text (was #8a6a3a ≈4.0:1) */
```

`--gold-2` (dekoratif) dan `.section-dark .eyebrow` tidak diubah.

- [ ] **Langkah 2: Logo klien dengan `next/image`**

Di `components/ClientLogos.tsx`, tambahkan import:

```tsx
import Image from "next/image";
```

Ganti:

```tsx
                    {/* Shown in each brand's original colours */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt={name} className="logo-img" loading="lazy" width={600} height={200} />
```

menjadi:

```tsx
                    {/* Shown in each brand's original colours */}
                    <Image
                      src={src}
                      alt={name}
                      className="logo-img"
                      width={600}
                      height={200}
                      sizes="(max-width: 640px) 45vw, 200px"
                      unoptimized={src.endsWith(".svg")}
                    />
```

- [ ] **Langkah 3: Heading tersembunyi di atas daftar produk**

Di `lib/dictionaries.ts`, tambahkan di objek `catalog` milik `en`:

```ts
    listH: "Products",
```

dan di objek `catalog` milik `id`:

```ts
    listH: "Daftar produk",
```

Di `components/CatalogView.tsx`, tepat sebelum `<div className="product-grid">`, tambahkan:

```tsx
          <h2 className="sr-only">{t.listH}</h2>
```

- [ ] **Langkah 4: Verifikasi**

```bash
npm run lint && npm run typecheck && npx next build && npx next start -p 3917
```

Bandingkan tampilan beranda dan katalog dengan sebelumnya. Warna emas sedikit lebih gelap, logo tetap rapi dan
tidak terpotong.

```bash
CHROME_PATH="/c/Program Files/Google/Chrome/Application/chrome.exe" \
  npx -y lighthouse@12.8.2 http://localhost:3917/id/catalog --only-categories=accessibility \
  --chrome-flags="--headless=new" --output=json --output-path=./lh-catalog.json --quiet
node -e "const a=require('./lh-catalog.json').audits;console.log(a['color-contrast'].score,a['heading-order'].score)"
```

Hasil yang diharapkan: `1 1`. Ulangi untuk `/id` dan pastikan audit `uses-responsive-images` tidak lagi menyebut
file di `/images/clients/`. Hapus `lh-catalog.json` setelahnya.

- [ ] **Langkah 5: Commit**

```bash
git add app/globals.css components/ClientLogos.tsx components/CatalogView.tsx lib/dictionaries.ts
git commit -m "fix: improve gold text contrast, optimise client logos, fix catalog heading order"
```

---

### Task 12: Kerapian kode

> Task ini belum dicoba di salinan.

**File:**
- Buat: `lib/dictionaries.test.ts`
- Ubah: `app/[lang]/page.tsx`, `app/[lang]/contact/page.tsx`, `components/ProductCard.tsx`,
  `components/CatalogView.tsx`, `components/Showroom.tsx`, `components/Warehouse.tsx`, `components/Shipping.tsx`,
  `lib/dictionaries.ts`, `lib/images.ts`, `lib/images.test.ts`, `lib/site.ts`, `lib/products.ts`

- [ ] **Langkah 1: Hapus contoh testimoni yang belum dipakai**

Di `app/[lang]/page.tsx`, hapus konstanta `SHOW_TESTIMONIALS` beserta komentarnya, array `testimonials`, dan
seluruh blok `{SHOW_TESTIMONIALS && ( ... )}`. Di `lib/dictionaries.ts`, hapus `testEyebrow` dan `testH` dari
objek `home` milik `en` dan `id`. Kalau nanti ada testimoni asli, bagian ini ditambahkan kembali dengan data asli.

- [ ] **Langkah 2: Test bentuk jamak jumlah produk (akan gagal)**

`lib/dictionaries.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { getDict } from "./dictionaries";

describe("catalog.count", () => {
  it("uses singular and plural in English", () => {
    expect(getDict("en").catalog.count(1)).toBe("1 product");
    expect(getDict("en").catalog.count(207)).toBe("207 products");
  });

  it("uses the same word in Indonesian", () => {
    expect(getDict("id").catalog.count(1)).toBe("1 produk");
    expect(getDict("id").catalog.count(207)).toBe("207 produk");
  });

  it("offers templates for the client-side counter", () => {
    expect(getDict("en").catalog.countTpl).toEqual({ one: "{n} product", many: "{n} products" });
  });
});
```

- [ ] **Langkah 3: Perbaiki `count` di `lib/dictionaries.ts`**

Di objek `catalog` milik `en`, ganti:

```ts
    count: (n: number) => `${n} products`,
```

menjadi:

```ts
    countTpl: { one: "{n} product", many: "{n} products" },
    count: (n: number) => (n === 1 ? "{n} product" : "{n} products").replace("{n}", String(n)),
```

Di objek `catalog` milik `id`, ganti:

```ts
    count: (n: number) => `${n} produk`,
```

menjadi:

```ts
    countTpl: { one: "{n} produk", many: "{n} produk" },
    count: (n: number) => `${n} produk`,
```

Di `components/CatalogView.tsx`, ganti:

```tsx
            countLabel={{ one: t.count(1), many: t.count(-1).replace("-1", "{n}") }}
```

menjadi:

```tsx
            countLabel={t.countTpl}
```

- [ ] **Langkah 4: Pindahkan teks hardcode ke kamus**

Di `lib/dictionaries.ts`:
- Objek `contact` milik `en`: tambahkan `qtyOptions: ["1–100 pcs", "100–500 pcs", "500–2,000 pcs", "2,000+ pcs"],`
- Objek `contact` milik `id`: tambahkan `qtyOptions: ["1–100 pcs", "100–500 pcs", "500–2.000 pcs", "2.000+ pcs"],`
- Objek `product` milik `en`: tambahkan `moqShort: "MOQ",`
- Objek `product` milik `id`: tambahkan `moqShort: "Min.",`

Di `app/[lang]/contact/page.tsx`, ganti properti `labels` pada `<WaForm>`:

```tsx
            labels={{ name: c.name, company: c.company, phone: c.phone, email: c.emailLabel, category: lang === "id" ? "Produk" : "Product", qty: lang === "id" ? "Jumlah" : "Quantity", message: c.message }}>
```

menjadi:

```tsx
            labels={{ name: c.name, company: c.company, phone: c.phone, email: c.emailLabel, category: c.interest, qty: c.qty, message: c.message }}>
```

(Label di pesan WhatsApp berubah dari "Produk" menjadi "Kategori produk", dan dari "Jumlah" menjadi "Perkiraan
jumlah", sama seperti label di form.)

Lalu ganti:

```tsx
                  {(lang === "id" ? ["1–100 pcs", "100–500 pcs", "500–2.000 pcs", "2.000+ pcs"] : ["1–100 pcs", "100–500 pcs", "500–2,000 pcs", "2,000+ pcs"]).map((o) => <option key={o}>{o}</option>)}
```

menjadi:

```tsx
                  {c.qtyOptions.map((o) => <option key={o}>{o}</option>)}
```

Di `components/ProductCard.tsx`, ganti:

```tsx
          <p className="muted small">{p.sizes.join(" · ")} — {lang === "id" ? "Min." : "MOQ"} {p.moq}</p>
```

menjadi:

```tsx
          <p className="muted small">{p.sizes.join(" · ")} — {getDict(lang).product.moqShort} {p.moq}</p>
```

- [ ] **Langkah 5: Satukan helper `key()` menjadi `photoKey`**

Tambahkan test di `lib/images.test.ts`. Ubah import menjadi
`import { captionFromFile, photoKey } from "./images";`, lalu tambahkan:

```ts
describe("photoKey", () => {
  it("drops folders, number prefix and extension", () => {
    expect(photoKey("/images/showroom/01-front-desk.jpg")).toBe("front-desk");
    expect(photoKey("/images/facility/3_rak-botol.webp")).toBe("rak-botol");
  });
});
```

Tambahkan di `lib/images.ts`, sebelum `captionFromFile`:

```ts
/** Lookup key for per-photo captions and alt text: "/images/showroom/01-front-desk.jpg" -> "front-desk". */
export const photoKey = (src: string) =>
  src.split("/").pop()!.replace(/\.[^.]+$/, "").replace(/^\d+[-_ ]*/, "");
```

Di `components/Showroom.tsx`, `components/Warehouse.tsx`, dan `components/Shipping.tsx`:
- hapus baris `const key = (src: string) => src.split("/").pop()!.replace(/\.[^.]+$/, "").replace(/^\d+[-_ ]*/, "");`
  (beserta komentar di atasnya kalau hanya menjelaskan baris itu),
- ganti setiap `key(src)` menjadi `photoKey(src)`,
- tambahkan `photoKey` ke import `@/lib/images`, misalnya
  `import { captionFromFile, photoKey, showroomPhotos } from "@/lib/images";`.

- [ ] **Langkah 6: Hapus field dan tipe duplikat**

Di `lib/site.ts`, hapus properti `description` (beserta isinya) dari objek `site`, karena tidak dipakai.

Di `lib/products.ts`, hapus baris `type Lang = "id" | "en";`, lalu tambahkan di bawah komentar pembuka file:

```ts
import type { Lang } from "./i18n";
```

- [ ] **Langkah 7: Verifikasi**

```bash
npm test && npm run typecheck && npm run lint && npx next build && npx next start -p 3917
```

Cek manual:
- `/en/catalog`: jumlah produk tertulis "207 products". Ketik pencarian sampai tersisa 1 hasil, maka tertulis
  "1 product".
- `/id/contact`: pilihan "Perkiraan jumlah" lengkap. Kirim form, dan pesan WhatsApp berisi label
  "Kategori produk" dan "Perkiraan jumlah".
- Beranda dan about: foto showroom, gudang, dan pengiriman tetap punya caption.

- [ ] **Langkah 8: Commit**

```bash
git add -A
git commit -m "refactor: tidy dictionary strings, photo keys and unused code"
```

---

### Task 13: `.env.example`, `.nvmrc`, dan `engines`

**File:**
- Buat: `.env.example`, `.nvmrc`
- Ubah: `package.json`, `.gitignore`

- [ ] **Langkah 1: Buat `.env.example`**

```bash
# Live domain without a trailing slash, e.g. https://www.gitaperfumebottle.com
# Leave empty to use the Vercel production URL.
NEXT_PUBLIC_SITE_URL=

# Set to 0 to keep the production deployment out of search engines.
# Preview deployments and local dev are always noindex.
NEXT_PUBLIC_ALLOW_INDEXING=
```

- [ ] **Langkah 2: Buat `.nvmrc`**

```
22
```

- [ ] **Langkah 3: Tambah `engines` di `package.json`**

```json
"engines": {
  "node": "^22.13.0"
}
```

- [ ] **Langkah 4: Tambah aturan env di `.gitignore`**

```
.env
.env*.local
```

- [ ] **Langkah 5: Commit**

```bash
git add .env.example .nvmrc package.json .gitignore
git commit -m "chore: document env vars and pin the Node version"
```

---

### Task 14: Prettier

Format ulang menyentuh hampir semua file (±40). Karena itu dibuat sebagai commit tersendiri, lalu commit tersebut
didaftarkan di `.git-blame-ignore-revs` supaya `git blame` tetap menunjuk ke perubahan yang sebenarnya.

**File:**
- Buat: `.prettierrc.json`, `.prettierignore`, `.git-blame-ignore-revs`
- Ubah: `package.json`, hampir semua file kode (format)

- [ ] **Langkah 1: Pasang dan konfigurasi**

```bash
npm i -D -E prettier@3.10.1
```

`.prettierrc.json`:

```json
{
  "printWidth": 120,
  "endOfLine": "auto"
}
```

`endOfLine: "auto"` dipakai karena checkout di Windows memakai CRLF (`core.autocrlf=true`), sedangkan isi repo
LF.

`.prettierignore`:

```
node_modules
.next
public
package-lock.json
next-env.d.ts
# Catalog rows are kept one product per line on purpose.
lib/products.ts
```

Tambahkan di `scripts` pada `package.json`:

```json
"format": "prettier --write .",
"format:check": "prettier --check ."
```

- [ ] **Langkah 2: Commit konfigurasi dulu**

```bash
git add .prettierrc.json .prettierignore package.json package-lock.json
git commit -m "chore: add Prettier config"
```

- [ ] **Langkah 3: Format seluruh repo dalam satu commit**

```bash
npm run format
npm run format:check && npm run lint && npm test && npx next build
git add -A
git commit -m "style: format codebase with Prettier"
```

- [ ] **Langkah 4: Daftarkan commit format di `.git-blame-ignore-revs`**

```bash
git rev-parse HEAD > .git-blame-ignore-revs
git config blame.ignoreRevsFile .git-blame-ignore-revs
git add .git-blame-ignore-revs
git commit -m "chore: ignore the Prettier commit in git blame"
```

GitHub membaca file ini secara otomatis.

---

### Task 15: CI dengan GitHub Actions

**File:**
- Buat: `.github/workflows/ci.yml`

- [ ] **Langkah 1: Buat `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true

jobs:
  verify:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v5
        with:
          node-version-file: .nvmrc
          cache: npm
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run format:check
      - run: npm test
      - run: npm run build
```

- [ ] **Langkah 2: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: run typecheck, lint, format check, tests and build on every PR"
```

Setelah PR dibuka, pastikan job `verify` hijau. Pertimbangkan mengaktifkan *branch protection* di `main`, supaya
PR hanya bisa di-merge kalau CI lolos.

---

### Task 16: README, verifikasi akhir, dan PR

**File:**
- Ubah: `README.md`

- [ ] **Langkah 1: Ganti isi `README.md`**

````markdown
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

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / serve it |
| `npm run lint` | ESLint |
| `npm run typecheck` | Route types + `tsc --noEmit` |
| `npm test` | Vitest (unit and data tests) |
| `npm run format` / `format:check` | Prettier |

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
````

- [ ] **Langkah 2: Verifikasi akhir dari instalasi bersih**

```bash
rm -rf node_modules .next
npm ci
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build && npm audit
```

Hasil yang diharapkan: semuanya lolos, dan `npm audit` → `found 0 vulnerabilities`.

```bash
npx next start -p 3917
```

Cek manual di browser (HP 390×844 dan desktop):
- [ ] Beranda, katalog, satu kategori, satu produk, panduan, about, dan contact tampil normal
- [ ] Menu mobile tertutup setelah pindah halaman
- [ ] Pengalih bahasa ID/EN berfungsi, dan `/` mengikuti pilihan terakhir
- [ ] Pencarian katalog berfungsi
- [ ] Form kontak membuka WhatsApp dengan pesan terisi
- [ ] `/id/products/tidak-ada` menampilkan 404 (status 404)

- [ ] **Langkah 3: Commit dan buka PR**

```bash
git add README.md
git commit -m "docs: update README"
git push -u origin chore/hardening
gh pr create --base main --title "Hardening: Next.js 16, lint, tests, CI, security headers" --body-file - <<'EOF'
## Ringkasan
Perbaikan dari audit 2026-12-02 (docs/audit/2026-12-02-audit-repo.md) dan langkah pertama arsitektur baru.

- Upgrade ke Next.js 16.4.6 (npm audit: 3 kerentanan → 0), middleware → proxy
- Cache Components (partialPrefetching off agar URL yang tidak ada tetap 404)
- ESLint, Prettier, Vitest, CI GitHub Actions
- Security headers, error boundary, font self-hosted (FCP beranda 2,8 s → 0,9 s)
- Perbaikan menu mobile, kontras warna, logo klien, JSON-LD
- Jam buka di satu tempat, kerapian kode

Keputusan: docs/adr/0001, 0002, 0005.

## Pengujian
- [ ] CI hijau
- [ ] Cek manual sesuai daftar di Plan 1 Task 16
EOF
```
