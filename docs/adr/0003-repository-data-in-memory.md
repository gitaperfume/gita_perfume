# Architecture Decision Record (ADR) 0003: Repository data dengan implementasi in-memory

**Tanggal:** 2026-12-02

Saat ini halaman dan komponen meng-import data langsung dari file TypeScript (`products`, `categories` dari
`lib/products.ts`, dan `guides` dari `lib/guides.ts`). Harga, stok, pembelian, dan pre-order tetap melalui
WhatsApp, jadi **database belum dibutuhkan**. Namun nantinya data produk akan dikelola lewat admin di dalam
Next.js.

Diputuskan memakai **pola repository** per fitur:

| Bagian | Isi |
|---|---|
| `types.ts` | Bentuk data domain (`Product`, `Category`, `Guide`) |
| `repository.ts` | Interface, misalnya `CatalogRepository` dengan `listProducts(lang)`, `findProduct(slug, lang)` |
| `seed.ts` | Data katalog yang sekarang ada di `lib/products.ts` |
| `memory.ts` | Implementasi interface yang membaca `seed.ts` (**read-only**) |
| `index.ts` | Fungsi yang dipanggil halaman (`getProducts`, `getProduct`, …), dengan `'use cache'` + `cacheTag` |

Halaman, komponen, `sitemap.ts`, dan `generateStaticParams` hanya memanggil fungsi di `index.ts`, tidak boleh
meng-import `seed.ts` atau `memory.ts` langsung. Aturan ini dijaga oleh ESLint (`no-restricted-imports`). Saat
database masuk, cukup ditambahkan `db.ts` yang mengimplementasikan interface yang sama, lalu satu baris di
`index.ts` diganti. Halaman, komponen, dan test tidak perlu diubah.

## Opsi yang dipertimbangkan

- **Biarkan import langsung, ganti semuanya saat database masuk.** Ditolak. Data dipakai di sekitar 20 file, jadi
  peralihannya akan menjadi satu perubahan besar yang sekaligus mengganti sumber data dan bentuk API.
- **Pakai database sekarang** (misalnya SQLite/PGlite in-memory). Ditolak. Belum ada data yang ditulis saat
  aplikasi berjalan, dan di Vercel memori tidak dibagi antar-instance serta hilang saat instance berhenti. Database
  baru dipilih (lewat ADR tersendiri) ketika admin dibangun.

## Konsekuensi

- Implementasi in-memory **hanya untuk baca**. Perubahan data tetap lewat kode lalu deploy, sama seperti sekarang.
- Fungsi baca menjadi `async`. `generateStaticParams`, `generateMetadata`, `sitemap()`, dan komponen yang memakai
  data menjadi `async`. Ini didukung penuh oleh Server Components.
- `index.ts` menjadi satu-satunya tempat untuk menandai cache (`cacheTag("product:<slug>")`). Admin nantinya cukup
  memanggil `updateTag`/`revalidateTag` untuk tag yang berubah.
- Teks antarmuka (`lib/dictionaries.ts`) tetap di kode. Yang nantinya pindah ke database hanya data yang diedit
  lewat admin.
