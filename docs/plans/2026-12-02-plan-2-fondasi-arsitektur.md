# Plan 2: Fondasi arsitektur

**Tanggal:** 2026-12-02

**Tujuan:** Menyiapkan struktur yang mendukung pengembangan ke depan (admin, backend di dalam Next.js) tanpa
mengubah perilaku situs: route group `(store)`, folder per fitur, repository data in-memory dengan cache, dan satu
titik akses foto.

**Pendekatan:** Dikerjakan setelah Plan 1 di-merge, di branch `refactor/feature-structure`, dengan satu commit per
task. Pemindahan file memakai `git mv` supaya riwayat tetap terlacak. Setiap task ditutup dengan test, lint, dan
build. Di akhir, seluruh situs di-crawl dan hasilnya harus sama dengan sebelum refactor (454 halaman, tanpa link
mati).

> Plan ini belum dicoba di salinan seperti Plan 1. Kode file baru ditulis lengkap. Untuk file yang diubah,
> yang dicantumkan adalah perubahannya, karena format file sudah berubah oleh Prettier di Plan 1.

**Referensi:** ADR [0003](../adr/0003-repository-data-in-memory.md),
[0005](../adr/0005-rendering-dengan-cache-components.md), [0006](../adr/0006-struktur-folder-per-fitur.md) ·
[Audit](../audit/2026-12-02-audit-repo.md) M8, M9

## Ketentuan umum

- Prasyarat: Plan 1 sudah di-merge ke `main`, dan CI hijau.
- Import lintas folder selalu memakai alias `@/...`, bukan `../`.
- Halaman, komponen, dan sitemap **hanya** membaca data lewat `@/features/<fitur>/data` (`index.ts`).
- Fungsi di `index.ts` memakai `'use cache'`, sehingga tidak diuji langsung di Vitest (`cacheLife`/`cacheTag`
  hanya berjalan di dalam Next). Yang diuji adalah `memory.ts`, `seed.ts`, dan helper murni di `lib.ts`.
- URL, tampilan, dan isi halaman tidak berubah.

## Struktur akhir

```
app/
  (store)/[lang]/...           semua halaman publik (dipindah dari app/[lang])
  global-error.tsx  globals.css  sitemap.ts  robots.ts  opengraph-image.tsx  icon.png  apple-icon.png  favicon.ico
features/
  catalog/
    components/                ProductCard, CatalogView, CatalogSearch, BottleArt
    data/                      types.ts, repository.ts, seed.ts, memory.ts, index.ts
    lib.ts                     kindOf, productTitle, productAlt, sizesShort, sizePages, getSizePage, PO_MOQ, buildSearchIndex
  guides/
    components/                GuideCard, RichText
    data/                      types.ts, repository.ts, seed.ts, memory.ts, index.ts
    lib.ts                     plain, readingMinutes, formatDate, anchor
  enquiry/components/          WaForm, WhatsAppFab
  company/components/          Showroom, Warehouse, Shipping, ClientLogos
components/                    Header, Footer, MobileMenu, Breadcrumbs, JsonLd, LangSwitch, ShopeeIcon
lib/                           i18n, dictionaries, site, hours, fonts, jsonld, media
proxy.ts
```

---

### Task 0: Persiapan

```bash
git checkout main && git pull
git checkout -b refactor/feature-structure
npm ci && npm test && npm run build
```

Catat jumlah test dan baris `Generating static pages (479/479)` sebagai pembanding.

---

### Task 1: Route group `(store)`

Root layout halaman publik pindah ke dalam route group, supaya nanti admin bisa punya root layout sendiri. Nama
dalam kurung tidak masuk URL.

- [ ] **Langkah 1: Pindahkan folder**

```bash
mkdir -p "app/(store)"
git mv "app/[lang]" "app/(store)/[lang]"
```

- [ ] **Langkah 2: Perbaiki path CSS di `app/(store)/[lang]/layout.tsx`**

```tsx
import "../globals.css";
```

menjadi:

```tsx
import "../../globals.css";
```

- [ ] **Langkah 3: Verifikasi**

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

Hasil yang diharapkan: build berhasil dengan jumlah halaman yang sama, dan URL di daftar route tetap `/id/...`
dan `/en/...` (tanpa `(store)`).

- [ ] **Langkah 4: Commit**

```bash
git add -A
git commit -m "refactor: move public pages into the (store) route group"
```

---

### Task 2: `proxy` tidak mengarahkan `/admin` dan `/api`

**File:** `proxy.ts`, `proxy.test.ts`

- [ ] **Langkah 1: Tulis test (akan gagal)**

Tambahkan di dalam `describe("proxy", ...)` pada `proxy.test.ts`:

```ts
  it.each(["/admin", "/admin/products", "/api/health"])("leaves %s alone", (path) => {
    const res = proxy(req(path, { "accept-language": "en" }));
    expect(res.headers.get("location")).toBeNull();
  });

  it("still redirects paths that only start with the same letters", () => {
    const res = proxy(req("/administrasi"));
    expect(res.headers.get("location")).toBe("http://localhost/id/administrasi");
  });
```

```bash
npm test
```

Hasil yang diharapkan: test `leaves /admin alone` dan seterusnya gagal (saat ini `/admin` diarahkan ke `/id/admin`).

- [ ] **Langkah 2: Ubah `proxy.ts`**

Tambahkan konstanta di atas fungsi `proxy`:

```ts
/** First path segments that are not pages of the bilingual site (no language prefix). */
const NOT_LOCALIZED = new Set(["admin", "api"]);
```

Di dalam fungsi `proxy`, ganti:

```ts
  if (isLang(first)) return NextResponse.next();
```

menjadi:

```ts
  if (isLang(first) || NOT_LOCALIZED.has(first)) return NextResponse.next();
```

Ubah `matcher` di `config` supaya proxy bahkan tidak dipanggil untuk `/admin`:

```ts
  matcher: ["/((?!_next/|api/|admin/|admin$|opengraph-image|icon|apple-icon|.*\\..*).*)"],
```

Perbarui komentar di atas `config` supaya menyebut `admin`.

- [ ] **Langkah 3: Verifikasi dan commit**

```bash
npm test && npm run lint && npm run build
git add proxy.ts proxy.test.ts
git commit -m "feat: keep /admin and /api out of the language redirect"
```

---

### Task 3: Repository katalog

**File:**
- Pindah: `lib/products.ts` → `features/catalog/data/seed.ts`, `lib/products.test.ts` →
  `features/catalog/data/memory.test.ts`
- Buat: `features/catalog/data/types.ts`, `repository.ts`, `memory.ts`, `index.ts`, `features/catalog/lib.ts`,
  `features/catalog/lib.test.ts`
- Ubah: semua pemakai `@/lib/products` (lihat Langkah 9)

- [ ] **Langkah 1: Pindahkan file data**

```bash
mkdir -p features/catalog/data
git mv lib/products.ts features/catalog/data/seed.ts
git mv lib/products.test.ts features/catalog/data/memory.test.ts
```

Di `.prettierignore`, ganti `lib/products.ts` menjadi `features/catalog/data/seed.ts`.

- [ ] **Langkah 2: Buat `features/catalog/data/types.ts`**

Pindahkan type `Shape`, `Category`, `Closure`, dan `Product` (beserta komentar JSDoc-nya) **apa adanya** dari
bagian atas `seed.ts` ke file ini, lalu ekspor semuanya:

```ts
// Domain types of the catalog. Shared by every implementation of CatalogRepository.
export type Shape =
  | "round"
  | "square"
  | "tall"
  | "flask"
  | "rollon"
  | "diffuser"
  | "atomizer"
  | "cap"
  | "box";

export type Category = {
  slug: string;
  name: string;
  blurb: string;
  /** Page heading and search title: the words buyers type into Google, e.g. "Botol Spray Parfum Drat". */
  title: string;
  shape: Shape;
};

/** Closure as written in the catalog: drat/ulir/putar = screw, easy pump/semi press, crimp/press, roll on. */
export type Closure = "screw" | "easy-pump" | "crimp" | "roll-on" | "screw-or-semi-press" | "ask";

export type Product = {
  slug: string;
  name: string;
  /** The model name exactly as printed in the client's catalog, so buyers can quote it on WhatsApp. */
  code: string;
  category: string;
  closure: Closure;
  badge?: "New" | "Pre-order";
  shape: Shape;
  glass: string; // tint used by the placeholder illustration (only shown if a photo is missing)
  cap: string;
  sizes: string[];
  material: string;
  neck: string;
  moq: string;
  finishes: string[];
  summary: string;
  featured?: boolean;
};
```

- [ ] **Langkah 3: Rapikan `features/catalog/data/seed.ts`**

1. Hapus definisi type yang sudah dipindah, lalu tambahkan di atas:
   `import type { Category, Product, Shape } from "./types";` (sesuaikan dengan type yang dipakai di file).
2. Ekspor empat daftar data, dengan mengubah `const productsEn`, `const productsId`, `const categoriesEn`, dan
   `const categoriesId` menjadi `export const ...`.
3. Pindahkan ke `features/catalog/lib.ts` (Langkah 6): `PO_MOQ`, `kindOf`, `sizesShort`, `productTitle`,
   `productAlt`, `sizePages`, dan `getSizePage`. Kalau `PO_MOQ` dipakai di dalam `seed.ts`, import dari
   `../lib`.
4. Hapus fungsi akses lama: `getCategories`, `getProducts`, `getCategory`, `getProduct`, `productsIn`,
   `productsWithSize`, serta alias `categories` dan `products`.

Setelah langkah ini, `seed.ts` hanya berisi baris katalog, helper pembangun data (`SHAPE`, `NECK`, `capOf`,
`finishesOf`, `summaryOf`, …), dan empat daftar yang diekspor.

- [ ] **Langkah 4: Buat `features/catalog/data/repository.ts`**

```ts
import type { Lang } from "@/lib/i18n";
import type { Category, Product } from "./types";

/**
 * How the catalog is read. Today: memory.ts (data in seed.ts). Later: a database implementation
 * with the same methods, swapped in index.ts (ADR 0003).
 */
export interface CatalogRepository {
  listCategories(lang: Lang): Promise<Category[]>;
  listProducts(lang: Lang): Promise<Product[]>;
  findCategory(slug: string, lang: Lang): Promise<Category | null>;
  findProduct(slug: string, lang: Lang): Promise<Product | null>;
}
```

- [ ] **Langkah 5: Buat `features/catalog/data/memory.ts`**

```ts
import type { Lang } from "@/lib/i18n";
import type { CatalogRepository } from "./repository";
import { categoriesEn, categoriesId, productsEn, productsId } from "./seed";

const categories = { en: categoriesEn, id: categoriesId } satisfies Record<Lang, unknown>;
const products = { en: productsEn, id: productsId } satisfies Record<Lang, unknown>;

/** Read-only catalog from seed.ts. Changing data means editing seed.ts and deploying. */
export const memoryCatalog: CatalogRepository = {
  async listCategories(lang) {
    return categories[lang];
  },
  async listProducts(lang) {
    return products[lang];
  },
  async findCategory(slug, lang) {
    return categories[lang].find((c) => c.slug === slug) ?? null;
  },
  async findProduct(slug, lang) {
    return products[lang].find((p) => p.slug === slug) ?? null;
  },
};
```

- [ ] **Langkah 6: Buat `features/catalog/lib.ts`**

Pindahkan isi `PO_MOQ`, `kindOf`, `sizesShort`, `productTitle`, `productAlt`, `sizePages`, dan `getSizePage`
**apa adanya** dari `seed.ts` (termasuk komentar), dengan import di atas:

```ts
import type { Lang } from "@/lib/i18n";
import type { Category, Product } from "./data/types";
```

Lalu tambahkan pembangun indeks pencarian. Fungsi ini menggantikan perhitungan di dalam setiap `ProductCard`
(audit M9), sehingga indeks dibuat sekali, bukan per kartu:

```ts
/**
 * Words the catalog search matches on, per product slug, in both languages: name, catalog code,
 * sizes, category, neck and finishes, plus badge keywords.
 */
export function buildSearchIndex(
  en: Product[],
  id: Product[],
  categoriesEn: Category[],
  categoriesId: Category[],
): Record<string, string> {
  const idBySlug = new Map(id.map((p) => [p.slug, p]));
  const catName = (list: Category[], slug: string) => list.find((c) => c.slug === slug)?.name;
  return Object.fromEntries(
    en.map((p) => {
      const other = idBySlug.get(p.slug);
      const badge = p.badge === "Pre-order" ? "pre-order preorder po" : p.badge === "New" ? "new baru" : "";
      const words = [
        p.name,
        p.code,
        p.sizes.join(" "),
        catName(categoriesEn, p.category),
        catName(categoriesId, p.category),
        p.neck,
        other?.neck,
        ...p.finishes,
        ...(other?.finishes ?? []),
        badge,
      ];
      return [p.slug, words.filter(Boolean).join(" ")];
    }),
  );
}
```

- [ ] **Langkah 7: Test untuk repository dan helper**

Di `features/catalog/data/memory.test.ts`, ganti import dan cara mengambil data supaya memakai repository:

Data diambil sekali dengan *top-level await* (didukung di file test ESM), karena callback `describe` tidak boleh
`async`.

```ts
import { describe, expect, it } from "vitest";
import { memoryCatalog } from "./memory";

const data = {
  id: { categories: await memoryCatalog.listCategories("id"), products: await memoryCatalog.listProducts("id") },
  en: { categories: await memoryCatalog.listCategories("en"), products: await memoryCatalog.listProducts("en") },
};

describe.each(["id", "en"] as const)("catalog data (%s)", (lang) => {
  const { categories, products } = data[lang];
  // ... isi it(...) sama seperti sebelumnya ...
});

it("has the same products in both languages", async () => {
  const id = (await memoryCatalog.listProducts("id")).map((p) => p.slug);
  const en = (await memoryCatalog.listProducts("en")).map((p) => p.slug);
  expect(id).toEqual(en);
});

it("finds a product and a category by slug, or null", async () => {
  expect((await memoryCatalog.findProduct("adg-doff", "id"))?.name).toBe("ADG Doff");
  expect(await memoryCatalog.findProduct("tidak-ada", "id")).toBeNull();
  expect((await memoryCatalog.findCategory("roll-on-bottles", "en"))?.name).toBe("Roll-on Bottles");
  expect(await memoryCatalog.findCategory("tidak-ada", "en")).toBeNull();
});
```

Buat `features/catalog/lib.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { memoryCatalog } from "./data/memory";
import { buildSearchIndex, getSizePage, productTitle } from "./lib";

const [en, id, catEn, catId] = await Promise.all([
  memoryCatalog.listProducts("en"),
  memoryCatalog.listProducts("id"),
  memoryCatalog.listCategories("en"),
  memoryCatalog.listCategories("id"),
]);

describe("buildSearchIndex", () => {
  const index = buildSearchIndex(en, id, catEn, catId);

  it("has one entry per product", () => {
    expect(Object.keys(index)).toHaveLength(en.length);
  });

  it("includes both category names and the catalog code", () => {
    const words = index["adg-doff"];
    expect(words).toContain("ADG DOFF");
    expect(words).toContain("Screw-neck Spray Bottles");
    expect(words).toContain("Botol Spray Drat");
  });
});

describe("helpers", () => {
  it("finds size pages", () => {
    expect(getSizePage("30ml")?.size).toBe("30 ml");
    expect(getSizePage("31ml")).toBeUndefined();
  });

  it("builds the search title", async () => {
    const p = (await memoryCatalog.findProduct("adg-doff", "id"))!;
    expect(productTitle(p, "id")).toBe("ADG Doff, Botol Spray Parfum 30ml, 50ml, 100ml");
  });
});
```

- [ ] **Langkah 8: Buat `features/catalog/data/index.ts`**

```ts
import { cacheLife, cacheTag } from "next/cache";
import type { Lang } from "@/lib/i18n";
import { buildSearchIndex } from "../lib";
import { memoryCatalog } from "./memory";
import type { CatalogRepository } from "./repository";
import type { Category, Product } from "./types";

export type { Category, Closure, Product, Shape } from "./types";

// The one line to change when the catalog moves to a database (ADR 0003).
const repo: CatalogRepository = memoryCatalog;

// Cache tags, so a future admin can refresh exactly what changed with updateTag()/revalidateTag().
export const catalogTags = {
  categories: "catalog:categories",
  products: "catalog:products",
  product: (slug: string) => `product:${slug}`,
};

export async function getCategories(lang: Lang): Promise<Category[]> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.categories);
  return repo.listCategories(lang);
}

export async function getProducts(lang: Lang): Promise<Product[]> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.products);
  return repo.listProducts(lang);
}

export async function getCategory(slug: string, lang: Lang): Promise<Category | null> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.categories);
  return repo.findCategory(slug, lang);
}

export async function getProduct(slug: string, lang: Lang): Promise<Product | null> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.products, catalogTags.product(slug));
  return repo.findProduct(slug, lang);
}

export async function getProductsInCategory(category: string, lang: Lang): Promise<Product[]> {
  return (await getProducts(lang)).filter((p) => p.category === category);
}

export async function getProductsWithSize(size: string, lang: Lang): Promise<Product[]> {
  return (await getProducts(lang)).filter((p) => p.sizes.includes(size));
}

/** Language-neutral slugs, for generateStaticParams and the sitemap. */
export async function getProductSlugs(): Promise<string[]> {
  return (await getProducts("en")).map((p) => p.slug);
}

export async function getCategorySlugs(): Promise<string[]> {
  return (await getCategories("en")).map((c) => c.slug);
}

/** Search words per product slug, built once for the whole catalog. */
export async function getSearchIndex(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.products, catalogTags.categories);
  const [en, id, catEn, catId] = await Promise.all([
    repo.listProducts("en"),
    repo.listProducts("id"),
    repo.listCategories("en"),
    repo.listCategories("id"),
  ]);
  return buildSearchIndex(en, id, catEn, catId);
}
```

- [ ] **Langkah 9: Ganti semua pemakai `@/lib/products`**

Semua fungsi data sekarang `async`. Komponen yang memanggilnya menjadi `async function` (Server Component).

| File | Perubahan |
|---|---|
| `app/(store)/[lang]/page.tsx` | `const categories = await getCategories(lang);` dan `const featured = (await getProducts(lang)).filter((p) => p.featured).slice(0, 8);`. `sizePages` di-import dari `@/features/catalog/lib`. |
| `app/(store)/[lang]/catalog/page.tsx` | `items={await getProducts(lang)}` |
| `app/(store)/[lang]/catalog/[category]/page.tsx` | `generateStaticParams` menjadi `async`, dengan slug dari `await getCategorySlugs()` ditambah `sizePages`. `pageFor` menjadi `async`: `getProductsWithSize`, `getCategory`, `getProductsInCategory`. Pemanggilnya: `const page = await pageFor(category, lang);`. `getSizePage` dan `sizePages` dari `@/features/catalog/lib`. |
| `app/(store)/[lang]/products/[slug]/page.tsx` | `generateStaticParams` menjadi `async`: `(await getProductSlugs()).map(...)`. `const p = await getProduct(slug, lang); if (!p) notFound();` dan `const cat = await getCategory(p.category, lang); if (!cat) notFound();` (menggantikan `!`). Produk terkait: `(await getProductsInCategory(p.category, lang)).filter(...).concat((await getProducts(lang)).filter(...)).slice(0, 4)`. `kindOf`, `productAlt`, dan `productTitle` dari `@/features/catalog/lib`. |
| `app/(store)/[lang]/panduan/[slug]/page.tsx` | `catalogLabel` menjadi `async` (`await getCategory(...)`). Sebelum `return`, hitung label sekali: `const catalogLinks = await Promise.all(g.catalog.map(async (path) => ({ path, label: await catalogLabel(path, lang) })));`, lalu render dari `catalogLinks`. |
| `app/(store)/[lang]/contact/page.tsx` | `const categories = await getCategories(lang);` |
| `app/sitemap.ts` | `export default async function sitemap()`, memakai `await getCategorySlugs()` dan `await getProductSlugs()`. `sizePages` dari `@/features/catalog/lib`. |
| `components/Footer.tsx` | `export default async function Footer(...)` dan `const categories = await getCategories(lang);` |
| `components/CatalogView.tsx` | `async`. `const categories = await getCategories(lang);` dan `const searchIndex = await getSearchIndex();`. Setiap kartu: `<ProductCard key={p.slug} p={p} lang={lang} search={searchIndex[p.slug]} />`. `sizePages` dari `@/features/catalog/lib`, type `Product` dari `@/features/catalog/data`. |
| `components/ProductCard.tsx` | `async`. Tambah prop opsional `search?: string`, dan hapus perhitungan `search` lokal (yang memanggil `getProduct` dua kali per kartu). Nama kategori: `const category = await getCategory(p.category, lang);`. `data-search={search}` hanya terisi di halaman katalog. `productAlt` dari `@/features/catalog/lib`. |
| `components/BottleArt.tsx` | `import type { Shape } from "@/features/catalog/data";` |
| `lib/guides.test.ts` | Ambil daftar slug dari `memoryCatalog` dan `sizePages`, bukan dari `./products` (dipindah lagi di Task 4). |

- [ ] **Langkah 10: Verifikasi**

```bash
grep -rn "lib/products" app components lib features --include=*.ts --include=*.tsx   # harus kosong
npm test && npm run typecheck && npm run lint && npm run build
```

Hasil yang diharapkan: build berhasil dengan jumlah halaman sama seperti Task 0. Cek di `npx next start`:
- Pencarian katalog tetap menemukan produk lewat nama Indonesia **dan** Inggris (misalnya `drat` dan `screw`).
- Halaman produk menampilkan produk terkait.

- [ ] **Langkah 11: Commit**

```bash
git add -A
git commit -m "refactor: read the catalog through a cached repository (in-memory for now)"
```

---

### Task 4: Repository panduan

**File:**
- Pindah: `lib/guides.ts` → `features/guides/data/seed.ts`
- Buat: `features/guides/data/types.ts`, `repository.ts`, `memory.ts`, `index.ts`, `features/guides/lib.ts`
- Pecah: `lib/guides.test.ts` → `features/guides/lib.test.ts` (helper) dan
  `features/guides/data/seed.test.ts` (integritas data dan link)

- [ ] **Langkah 1: Pindahkan dan pisahkan**

```bash
mkdir -p features/guides/data
git mv lib/guides.ts features/guides/data/seed.ts
git mv lib/guides.test.ts features/guides/data/seed.test.ts
```

- `features/guides/data/types.ts`: pindahkan `GuideSection`, `GuideText`, dan `Guide` apa adanya, lalu ekspor.
- `features/guides/lib.ts`: pindahkan `plain`, `readingMinutes`, `formatDate`, dan `anchor` apa adanya (import
  `Lang` dari `@/lib/i18n` dan `GuideText` dari `./data/types`).
- `features/guides/data/seed.ts`: sisakan komentar panduan penulisan di bagian atas dan array `guides` yang
  diekspor. Hapus `getGuide` dan `guidesByDate`.

- [ ] **Langkah 2: Buat `features/guides/data/repository.ts`**

```ts
import type { Guide } from "./types";

/** How guide articles are read. Today: memory.ts (seed.ts). Later: a database or CMS (ADR 0003). */
export interface GuideRepository {
  listGuides(): Promise<Guide[]>;
  findGuide(slug: string): Promise<Guide | null>;
}
```

- [ ] **Langkah 3: Buat `features/guides/data/memory.ts`**

```ts
import type { GuideRepository } from "./repository";
import { guides } from "./seed";

/** Read-only guides from seed.ts. */
export const memoryGuides: GuideRepository = {
  async listGuides() {
    return guides;
  },
  async findGuide(slug) {
    return guides.find((g) => g.slug === slug) ?? null;
  },
};
```

- [ ] **Langkah 4: Buat `features/guides/data/index.ts`**

```ts
import { cacheLife, cacheTag } from "next/cache";
import { memoryGuides } from "./memory";
import type { GuideRepository } from "./repository";
import type { Guide } from "./types";

export type { Guide, GuideSection, GuideText } from "./types";

// The one line to change when guides move to a database or CMS (ADR 0003).
const repo: GuideRepository = memoryGuides;

export const guideTags = {
  all: "guides",
  guide: (slug: string) => `guide:${slug}`,
};

export async function getGuides(): Promise<Guide[]> {
  "use cache";
  cacheLife("max");
  cacheTag(guideTags.all);
  return repo.listGuides();
}

/** Newest first. */
export async function getGuidesByDate(): Promise<Guide[]> {
  return [...(await getGuides())].sort((a, b) => b.published.localeCompare(a.published));
}

export async function getGuide(slug: string): Promise<Guide | null> {
  "use cache";
  cacheLife("max");
  cacheTag(guideTags.all, guideTags.guide(slug));
  return repo.findGuide(slug);
}
```

- [ ] **Langkah 5: Pecah test**

- `features/guides/lib.test.ts`: berisi `describe("plain")`, `describe("anchor")`, dan `describe("formatDate")`
  dari test lama, dengan import dari `./lib`.
- `features/guides/data/seed.test.ts`: berisi `sitePaths`, `texts()`, dan `describe("guides data")`. Import
  `guides` dari `./seed`, type `GuideText` dari `./types`, data katalog dari
  `@/features/catalog/data/memory`, dan `sizePages` dari `@/features/catalog/lib`. Karena data katalog sekarang
  async, ambil dengan *top-level await* sebelum membentuk `sitePaths` (callback `describe` tidak boleh `async`):

  ```ts
  const categories = await memoryCatalog.listCategories("en");
  const products = await memoryCatalog.listProducts("en");
  ```

- [ ] **Langkah 6: Ganti semua pemakai `@/lib/guides`**

| File | Perubahan |
|---|---|
| `app/(store)/[lang]/page.tsx` | `(await getGuidesByDate()).slice(0, 3)` |
| `app/(store)/[lang]/panduan/page.tsx` | `const list = await getGuidesByDate();` |
| `app/(store)/[lang]/panduan/[slug]/page.tsx` | `generateStaticParams` menjadi `async` dengan `await getGuides()`. `const g = await getGuide(slug); if (!g) notFound();`, dan hal yang sama di `generateMetadata`. Artikel lain: `(await getGuides()).filter(...)`. `anchor`, `formatDate`, `plain`, dan `readingMinutes` dari `@/features/guides/lib`. |
| `app/sitemap.ts` | `await getGuides()` |
| `components/GuideCard.tsx` | `readingMinutes` dari `@/features/guides/lib`, type `Guide` dari `@/features/guides/data` |

- [ ] **Langkah 7: Verifikasi dan commit**

```bash
grep -rn "lib/guides" app components lib features --include=*.ts --include=*.tsx   # harus kosong
npm test && npm run typecheck && npm run lint && npm run build
git add -A
git commit -m "refactor: read guides through a cached repository (in-memory for now)"
```

---

### Task 5: `lib/media`, satu titik akses foto

Saat ini foto dicari dari `public/` berdasarkan nama file saat build (audit M8). Nama modulnya diganti supaya jelas
bahwa ini satu-satunya tempat yang perlu diubah kalau nanti foto disimpan di penyimpanan lain (misalnya foto yang
di-upload lewat admin).

- [ ] **Langkah 1: Ganti nama file**

```bash
git mv lib/images.ts lib/media.ts
git mv lib/images.test.ts lib/media.test.ts
```

Di `lib/media.test.ts`, ubah import `./images` menjadi `./media`.

- [ ] **Langkah 2: Perbarui komentar pembuka `lib/media.ts`**

Ganti komentar di bawah import dengan:

```ts
// Single entry point for site photos. Today photos are found by FILE NAME in /public/images at
// build time (drop a file, redeploy; anything missing falls back to the drawn placeholder).
// When photos move to object storage (e.g. uploads from an admin), only this module changes:
// keep the exported function names and return public URLs.
```

- [ ] **Langkah 3: Ganti import di semua pemakai**

```bash
grep -rln '@/lib/images' app components features
```

Di setiap file yang muncul, ganti `@/lib/images` menjadi `@/lib/media`.

- [ ] **Langkah 4: Verifikasi dan commit**

```bash
grep -rn "lib/images" app components lib features --include=*.ts --include=*.tsx   # harus kosong
npm test && npm run typecheck && npm run lint && npm run build
git add -A
git commit -m "refactor: rename lib/images to lib/media as the single photo entry point"
```

---

### Task 6: Pindahkan komponen ke folder fitur

- [ ] **Langkah 1: Pindahkan file**

```bash
mkdir -p features/catalog/components features/guides/components features/enquiry/components features/company/components
git mv components/ProductCard.tsx components/CatalogView.tsx components/CatalogSearch.tsx components/BottleArt.tsx features/catalog/components/
git mv components/GuideCard.tsx components/RichText.tsx features/guides/components/
git mv components/WaForm.tsx components/WhatsAppFab.tsx features/enquiry/components/
git mv components/Showroom.tsx components/Warehouse.tsx components/Shipping.tsx components/ClientLogos.tsx features/company/components/
```

Yang tetap di `components/`: `Header`, `Footer`, `MobileMenu`, `Breadcrumbs`, `JsonLd`, `LangSwitch`,
`ShopeeIcon`.

- [ ] **Langkah 2: Perbarui import**

```bash
npm run typecheck
```

Setiap error `Cannot find module` menunjukkan import yang perlu diganti. Pola penggantiannya:

| Import lama | Import baru |
|---|---|
| `@/components/ProductCard`, `CatalogView`, `CatalogSearch`, `BottleArt` | `@/features/catalog/components/<Nama>` |
| `@/components/GuideCard`, `RichText` | `@/features/guides/components/<Nama>` |
| `@/components/WaForm`, `WhatsAppFab` | `@/features/enquiry/components/<Nama>` |
| `@/components/Showroom`, `Warehouse`, `Shipping`, `ClientLogos` | `@/features/company/components/<Nama>` |
| Import relatif `./X` di dalam file yang dipindah (misalnya `./Breadcrumbs`, `./JsonLd`, `./ProductCard`, `./BottleArt`) | Alias penuh, misalnya `@/components/Breadcrumbs`, `@/features/catalog/components/ProductCard` |

- [ ] **Langkah 3: Verifikasi dan commit**

```bash
npm run typecheck && npm run lint && npm test && npm run build
git add -A
git commit -m "refactor: group components by feature"
```

---

### Task 7: Jaga batas antar-lapisan dengan ESLint, dan perbarui dokumentasi

- [ ] **Langkah 1: Tambahkan aturan di `eslint.config.mjs`**

Tambahkan objek ini di dalam array `defineConfig([...])`, sebelum `globalIgnores(...)`:

```js
  {
    files: ["app/**", "components/**", "features/*/components/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/features/*/data/seed", "@/features/*/data/memory", "**/data/seed", "**/data/memory"],
              message: "Read data through @/features/<feature>/data (index.ts). See docs/adr/0003.",
            },
          ],
        },
      ],
    },
  },
```

- [ ] **Langkah 2: Pastikan aturannya bekerja**

Tambahkan sementara `import { productsEn } from "@/features/catalog/data/seed";` di
`app/(store)/[lang]/catalog/page.tsx`, lalu jalankan `npm run lint`. Hasil yang diharapkan: error
`no-restricted-imports` dengan pesan di atas. Hapus kembali baris tersebut.

- [ ] **Langkah 3: Perbarui bagian "Where things live" di `README.md`**

```markdown
## Where things live

- `app/(store)/[lang]/` — public pages under `/id/...` and `/en/...` (the route group does not appear in URLs)
- `features/<feature>/` — everything one feature owns: `components/`, `data/` (types, repository, seed, cached
  `index.ts`) and `lib.ts`. Features: `catalog`, `guides`, `enquiry` (WhatsApp quote flow), `company`
- `components/` — shared UI: header, footer, breadcrumbs, JSON-LD
- `lib/` — cross-cutting: i18n, dictionaries, site info, opening hours, fonts, media (photos)
- `proxy.ts` — language redirect (skips `/admin` and `/api`)
- `docs/adr/` — architecture decisions · `docs/plans/` — work plans · `docs/audit/` — audit reports

Pages read data only through `@/features/<feature>/data`. Today the data lives in `seed.ts` files (read-only,
edited in code); a database can replace it behind the same functions (ADR 0003).
```

Perbarui juga baris tentang data di `docs/PHOTO-GUIDE.md` kalau di sana disebut `lib/products.ts` atau
`lib/images.ts`.

- [ ] **Langkah 4: Commit**

```bash
git add -A
git commit -m "chore: enforce data access through feature index files; update docs"
```

---

### Task 8: Verifikasi menyeluruh dan PR

- [ ] **Langkah 1: Tambahkan skrip pengecekan situs**

Buat `scripts/check-site.mjs`. Skrip ini meng-crawl semua URL di sitemap, lalu semua link internal dan gambar di
halaman-halaman tersebut, sehingga bisa dipakai lagi setiap kali ada refactor besar:

```js
// Crawls every sitemap URL on a running server, then every internal link and image on those pages.
// Usage: npm run build && npx next start -p 3917, then: node scripts/check-site.mjs http://localhost:3917
const base = process.argv[2] ?? "http://localhost:3000";
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(new URL(m[1]).pathname, base).href);

const status = new Map();
const firstSeenOn = new Map();
const problems = [];

for (const url of pages) {
  const res = await fetch(url, { redirect: "manual" });
  status.set(url, res.status);
  if (res.status !== 200) {
    problems.push(`page ${new URL(url).pathname} -> ${res.status}`);
    continue;
  }
  const html = await res.text();
  const path = new URL(url).pathname;
  const refs = [
    ...[...html.matchAll(/<a\s[^>]*href="([^"#]+)/g)].map((m) => m[1]),
    ...[...html.matchAll(/<img\s[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]),
  ];
  for (const ref of refs.map((r) => r.replace(/&amp;/g, "&"))) {
    if (!ref.startsWith("/") || ref.startsWith("//")) continue;
    const u = new URL(ref, base).href;
    if (!firstSeenOn.has(u)) firstSeenOn.set(u, path);
  }
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) problems.push(`page ${path} does not have exactly one <h1>`);
}

for (const [u, from] of firstSeenOn) {
  if (!status.has(u)) status.set(u, (await fetch(u, { redirect: "manual" })).status);
  if (status.get(u) >= 400) problems.push(`link ${new URL(u).pathname} -> ${status.get(u)} (first seen on ${from})`);
}

console.log(`pages: ${pages.length}, internal links and images checked: ${firstSeenOn.size}`);
if (problems.length) {
  console.log(problems.join("\n"));
  process.exit(1);
}
console.log("OK");
```

Tambahkan di `scripts` pada `package.json`:

```json
"check:site": "node scripts/check-site.mjs http://localhost:3917"
```

- [ ] **Langkah 2: Jalankan semua pengecekan**

```bash
rm -rf .next && npm ci
npm run typecheck && npm run lint && npm run format:check && npm test && npm run build
npx next start -p 3917
```

Di terminal lain:

```bash
npm run check:site
```

Hasil yang diharapkan: `pages: 454`, dan di akhir `OK`. Angka 454 harus sama dengan sebelum refactor. Kalau
berbeda, berarti ada halaman yang hilang atau bertambah.

Cek manual, sama seperti Plan 1 Task 16: semua halaman utama, menu mobile, pengalih bahasa, pencarian katalog,
form kontak, dan 404 untuk slug yang tidak ada.

- [ ] **Langkah 3: Commit dan buka PR**

```bash
git add scripts/check-site.mjs package.json
git commit -m "chore: add a site crawl check"
git push -u origin refactor/feature-structure
gh pr create --base main --title "Fondasi arsitektur: route group, folder per fitur, repository data" --body-file - <<'EOF'
## Ringkasan
Refactor tanpa perubahan perilaku, sesuai ADR 0003 dan 0006:

- Halaman publik pindah ke route group `app/(store)/[lang]` (URL tidak berubah)
- Folder per fitur: `features/catalog`, `guides`, `enquiry`, `company`
- Data katalog dan panduan dibaca lewat repository (implementasi in-memory) dengan `'use cache'` + `cacheTag`
- `lib/images` → `lib/media` sebagai satu titik akses foto
- `proxy` tidak lagi mengarahkan `/admin` dan `/api`
- Aturan ESLint menjaga agar halaman tidak membaca `seed.ts` langsung
- Indeks pencarian katalog dibuat sekali, tidak lagi per kartu produk

## Pengujian
- [ ] CI hijau
- [ ] `npm run check:site`: 454 halaman, OK
- [ ] Cek manual halaman utama
EOF
```
