# Architecture Decision Record (ADR) 0006: Struktur folder per fitur dan route group

**Tanggal:** 2026-12-02

Saat ini kode dikelompokkan per jenis file: semua komponen di `components/`, semua data dan helper di `lib/`.
Untuk ukuran sekarang ini masih mudah diikuti. Namun ketika fitur bertambah (admin, dan nantinya mungkin keranjang
serta order), kode satu fitur akan tersebar di banyak folder. Diputuskan memakai struktur berikut:

```
app/
  (store)/[lang]/...        halaman publik (nama dalam kurung tidak masuk URL, jadi URL tidak berubah)
  (admin)/admin/...         nanti, dengan root layout sendiri
  global-error.tsx, sitemap.ts, robots.ts, opengraph-image.tsx
features/
  catalog/
    components/             ProductCard, CatalogView, CatalogSearch, BottleArt
    data/                   types, repository, seed, memory, index (ADR 0003)
    lib.ts                  helper murni (judul SEO, alt text, halaman ukuran)
  guides/
    components/             GuideCard, RichText
    data/                   pola yang sama
    lib.ts                  plain, anchor, readingMinutes, formatDate
  enquiry/components/       WaForm, WhatsAppFab (alur penawaran lewat WhatsApp)
  company/components/       Showroom, Warehouse, Shipping, ClientLogos
components/                 dipakai bersama: Header, Footer, MobileMenu, Breadcrumbs, JsonLd, LangSwitch, ShopeeIcon
lib/                        lintas fitur: i18n, dictionaries, site, hours, fonts, jsonld, media
proxy.ts
```

Aturannya:

1. **Satu fitur, satu folder.** Komponen, data, dan helper milik satu fitur berada di `features/<fitur>/`.
2. **`app/` hanya routing.** File `page.tsx` merangkai komponen dan memanggil fungsi data, tanpa logika bisnis.
3. **Antar-fitur hanya lewat `index.ts` di folder `data/`.** Tidak meng-import `seed.ts` atau `memory.ts` milik
   fitur lain (dijaga oleh ESLint).
4. **`components/` dan `lib/`** hanya untuk yang benar-benar dipakai lintas fitur.

## Konsekuensi

- Root layout halaman publik pindah ke `app/(store)/[lang]/layout.tsx`. Admin nantinya mendapat root layout
  sendiri di `app/(admin)/admin/layout.tsx`, dengan CSS, font, dan navigasi yang terpisah.
- `proxy.ts` mengecualikan `admin` dan `api` (selain yang sudah dikecualikan), supaya `/admin` tidak diarahkan ke
  `/id/admin`.
- Pemindahan file dilakukan dengan `git mv` dalam satu PR tersendiri (Plan 2) tanpa mengubah perilaku, supaya
  riwayat git tetap terlacak dan review mudah.
