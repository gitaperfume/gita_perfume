# Audit repo `gita_perfume`, 2 Desember 2026

Audit menyeluruh terhadap branch `main` (commit `7409812`) sebelum pengembangan dilanjutkan. Seluruh kode
dibaca, lalu dilengkapi pengecekan otomatis dan pengujian langsung di browser. Setiap temuan sudah dipetakan ke
rencana perbaikan:

- [Plan 1: Hardening](../plans/2026-12-02-plan-1-hardening.md) (kode **P1-T*n***)
- [Plan 2: Fondasi arsitektur](../plans/2026-12-02-plan-2-fondasi-arsitektur.md) (**P2-T*n***)
- [Plan 3: Tailwind + shadcn/ui](../plans/2026-12-02-plan-3-tailwind-shadcn.md)

Keputusan arsitekturnya dicatat di [docs/adr/](../adr/).

## Ringkasan

Secara umum **fondasi kodenya sudah baik**. Pola Next.js-nya tepat, SEO dan aksesibilitas sudah diperhatikan,
tidak ada secret di repo, dan tidak ada link mati. Yang perlu dibenahi terutama:

- **Perkakas engineering**: lint belum berjalan, belum ada test, dan belum ada CI.
- **Beberapa bug**: menu mobile dan structured data produk.
- **Versi dependensi** yang punya kerentanan.
- **Konten** yang masih perlu dikonfirmasi ke klien (placeholder dan beberapa klaim).

| Prioritas | Jumlah | Contoh |
|---|---|---|
| Tinggi | 4 | Dependensi rentan, menu mobile, lint belum berjalan, konten yang perlu dikonfirmasi |
| Sedang | 9 | Belum ada test/CI dan security headers, laporan error di Search Console, kontras warna, font memperlambat render |
| Rendah | 10 | Judul SEO terlalu panjang, teks yang belum masuk kamus, helper duplikat |

## Cara audit

| Pengecekan | Alat | Hasil |
|---|---|---|
| Membaca kode | Manual, seluruh `app/`, `components/`, `lib/`, dan konfigurasi | Lihat temuan di bawah |
| Typecheck | `tsc --noEmit` | ✅ 0 error |
| Lint | ESLint 9 + `eslint-config-next@16` (dicoba di salinan) | ❌ 2 error, 1 warning |
| Kerentanan dependensi | `npm audit` | ❌ 3 (2 high, 1 moderate). Setelah upgrade ke Next 16: ✅ 0 |
| Build | `next build` | ✅ 465 entri (454 halaman + route teknis) |
| Crawl semua URL di sitemap | Skrip crawler | ✅ 454/454 halaman berstatus 200, 691 link internal OK, semua `<img>` punya alt, tidak ada ID duplikat, setiap halaman punya satu `<h1>`, JSON-LD valid |
| Lighthouse (mobile) | Lighthouse 12.8 | Performance 82–92, Accessibility 94–96, Best Practices 100 |
| Interaksi di browser | agent-browser, layar 390×844 | ❌ Menu mobile tidak tertutup setelah pindah halaman |

> Skor SEO Lighthouse 69 muncul karena build lokal memang otomatis `noindex` (hanya deployment produksi di
> Vercel yang boleh diindeks), jadi ini bukan masalah.

---

## Prioritas tinggi

### H1. Dependensi dengan kerentanan yang diketahui
`npm audit` di `main` menemukan **postcss ≤ 8.5.22** (terbawa `next@15.5.29`, high) dan **sharp ≤ 0.35.5**
(high, dari libvips, libheif, dan librsvg). Risiko nyatanya kecil karena keduanya hanya memproses CSS dan gambar
milik sendiri, tetapi tetap perlu ditutup.
**Bukti:** di salinan yang sudah memakai Next 16.4.6, `npm audit` menghasilkan `found 0 vulnerabilities`.
**Perbaikan:** P1-T2 (upgrade ke Next 16, lihat ADR-0001).

### H2. Menu mobile tetap terbuka setelah pindah halaman
Menu mobile memakai `<details>`. Karena header tidak dirender ulang saat berpindah halaman, atribut `open`
tetap terpasang. Setelah pengunjung mengetuk "Katalog", halaman katalog terbuka **di bawah menu yang masih
menutupi layar**. Sebagian besar pengunjung datang dari HP, jadi ini cukup berdampak.
**Bukti:** di browser (390×844), `details.open` bernilai `true` sebelum dan sesudah berpindah ke `/id/catalog`.
Perbaikannya sudah diuji di salinan, dan hasilnya menjadi `false` setelah berpindah halaman.
**Perbaikan:** P1-T5 (menu menutup otomatis saat halaman berganti, dan tetap berfungsi tanpa JavaScript).

### H3. Lint belum berjalan
Script `lint` di `package.json` memanggil `next lint`, tetapi ESLint belum terpasang dan belum ada
konfigurasinya. `next lint` juga sudah dihapus di Next 16. Saat lint dipasang di salinan, muncul 2 error dari
aturan React hooks yang baru:
- `components/CatalogSearch.tsx:33`: `setState` dipanggil di dalam `useEffect`.
- `components/LangSwitch.tsx:15`: `document.cookie` ditulis langsung di dalam komponen.

**Perbaikan:** P1-T4.

### H4. Data dan klaim yang perlu dikonfirmasi ke klien
Bagian ini bukan bug kode. Isinya tampil ke pengunjung dan masuk ke data untuk Google, jadi harus benar.
Kebenarannya tidak bisa dipastikan dari kode, sehingga perlu dikonfirmasi oleh klien:

| Lokasi | Isi | Catatan |
|---|---|---|
| `lib/site.ts:32-33`, `:88`, `lib/dictionaries.ts:278`, `:570` | Jam buka "Senin–Sabtu 08.00–17.00" dan tahun berdiri "2015" | Sudah ditandai `PLACEHOLDER` di kode |
| `lib/dictionaries.ts:69`, `:349` | "1.500+ brand pelanggan" dan "200+ model botol" | Perlu angka dari klien |
| `lib/dictionaries.ts:168-173` (dan versi ID) | Linimasa 2015, 2018, 2021, 2024 | Perlu dikonfirmasi, karena tahun berdiri masih placeholder |
| `lib/dictionaries.ts` (USP dan FAQ) | "Dikirim 1–3 hari kerja", "custom 2–4 minggu", "dibalas dalam 1 hari kerja", "setiap batch dites bocor", "sablon in-house" | Perlu dikonfirmasi sesuai operasional |
| `lib/products.ts` | Nama, kode, dan ukuran 207 produk | Dicocokkan dengan katalog PDF |
| `lib/products.ts` | Beberapa nama model memakai nama merek lain (misalnya "Byredo Black") | Perlu dipastikan klien, karena nama ini juga dipakai di judul halaman untuk Google |
| `lib/guides.ts` | Isi 5 artikel panduan | Perlu dibaca ulang oleh klien |

**Tindak lanjut:** daftar ini diteruskan ke klien. Setelah ada jawaban, jam buka cukup diubah di satu tempat
(P1-T7).

---

## Prioritas sedang

| # | Temuan | Bukti / lokasi | Perbaikan |
|---|---|---|---|
| M1 | Belum ada test | Belum ada file test maupun test runner | P1-T1 (Vitest untuk logika, integritas data, dan proxy) |
| M2 | Belum ada CI | Belum ada `.github/workflows` | P1-T15 |
| M3 | Belum ada security headers, dan header `X-Powered-By: Next.js` masih terkirim | `next.config.mjs` | P1-T8 |
| M4 | Search Console akan melaporkan **±414 item tidak valid**. JSON-LD `Product` wajib punya `offers`, `review`, atau `aggregateRating`, sementara harga memang sengaja lewat WhatsApp. | `app/[lang]/products/[slug]/page.tsx:128-143` | P1-T6: blok JSON-LD `Product` dihapus. `BreadcrumbList`, `ItemList`, dan `Store` tetap. Type `Product` di kode tidak berubah. |
| M5 | Font Google memperlambat render sekitar 1,8 detik | Lighthouse `render-blocking-resources`, `<link>` di `app/[lang]/layout.tsx:65-72` | P1-T3 (`next/font`). Di salinan, FCP beranda turun dari **2,8 s menjadi 0,9 s** |
| M6 | Kontras teks emas belum memenuhi WCAG AA (`#8a6a3a` di atas `#f7f2ea` ≈ 4,0:1, sedangkan teks kecil butuh 4,5:1) | Lighthouse `color-contrast` di `.eyebrow` dan `<em>` | P1-T11 (`#75582f` ≈ 5,3:1) |
| M7 | Logo klien memakai PNG 600×200 tanpa optimasi | Lighthouse: bisa hemat ±354 KiB di beranda | P1-T11 (`next/image`) |
| M8 | Foto dicari berdasarkan nama file di `public/` saat build (`fs.existsSync`) | `lib/images.ts` | Aman untuk sekarang. Agar nanti mudah diganti ke penyimpanan foto lain, aksesnya disatukan di P2-T5. |
| M9 | Katalog merender semua produk lalu memfilternya di browser. DOM berisi 2.037 elemen, dan teks pencarian dibuat ulang untuk setiap kartu (O(n²)). | Lighthouse `dom-size`, `components/ProductCard.tsx:12-16` | Indeks pencarian dibuat sekali di P2-T3. Paginasi baru diperlukan saat produk sudah ribuan (ADR-0005). |

## Prioritas rendah

| # | Temuan | Lokasi | Perbaikan |
|---|---|---|---|
| L1 | Isi JSON-LD belum meng-escape karakter `<` | `components/JsonLd.tsx` | P1-T6 |
| L2 | Jam buka ditulis di 4 tempat | `lib/site.ts`, `lib/dictionaries.ts` (×2) | P1-T7 |
| L3 | Belum ada `error.tsx` dan `global-error.tsx` | `app/` | P1-T10 |
| L4 | Masih ada contoh testimoni (placeholder) yang disembunyikan dengan `SHOW_TESTIMONIALS = false`. Lebih aman dihapus supaya tidak tampil tanpa sengaja sebelum ada testimoni asli. | `app/[lang]/page.tsx:26-34`, `:178-193` | P1-T12 |
| L5 | Ada teks dua bahasa yang ditulis langsung di komponen, dan bentuk jamak Inggris muncul sebagai "1 products" | `contact/page.tsx:90`, `:110`, `ProductCard.tsx:30`, `CatalogView.tsx:33`, `lib/dictionaries.ts:219` | P1-T12 |
| L6 | Helper `key()` ada di 3 file | `Showroom.tsx:8`, `Warehouse.tsx:9`, `Shipping.tsx:9` | P1-T12 |
| L7 | `site.description` tidak dipakai, dan `type Lang` didefinisikan ulang | `lib/site.ts`, `lib/products.ts:37` | P1-T12 |
| L8 | Urutan heading di katalog melompat dari `h1` ke `h3` | Lighthouse `heading-order` | P1-T11 |
| L9 | 163 judul halaman lebih dari 65 karakter dan 151 meta description di luar 50–170 karakter, sehingga terpotong di Google | Crawler | Perlu keputusan penulisan konten (template judul `%s \| Gita Perfume Bottle` saja sudah 22 karakter). Dibahas bersama klien. |
| L10 | README belum mengikuti kondisi terbaru | `README.md` | P1-T16 |

---

## Keamanan

| Area | Hasil |
|---|---|
| Secret atau kredensial di repo | ✅ Tidak ada |
| Endpoint server (API, Server Actions) | ✅ Belum ada, jadi permukaan serangannya sangat kecil |
| `middleware` (redirect bahasa) | ✅ Bahasa divalidasi dengan daftar yang diizinkan, dan redirect tetap di domain yang sama |
| `dangerouslySetInnerHTML` | ⚠️ Hanya di `JsonLd`. Datanya statis, tetapi `<` belum di-escape (L1). |
| Link eksternal | ✅ `target="_blank"` selalu disertai `rel="noopener"` |
| Form kontak | ✅ Diproses di browser saja: teks di-`encodeURIComponent` lalu dibuka di wa.me. Tidak ada data yang dikirim ke server. |
| Security headers | ❌ Belum ada (M3) |
| Dependensi | ❌ 2 high, 1 moderate (H1) |
| Cookie | ✅ Hanya `NEXT_LOCALE` (preferensi bahasa). Belum ada analytics, jadi banner cookie belum diperlukan. Perlu ditinjau ulang kalau Google Analytics ditambahkan, terkait UU PDP. |
| Indexing deployment preview | ✅ Preview dan lokal otomatis `noindex` dan `Disallow: /` |

## Yang sudah baik dan perlu dipertahankan

- SEO teknis lengkap: canonical, `hreflang` dengan `x-default`, sitemap dua bahasa, JSON-LD (`Store`,
  `BreadcrumbList`, `ItemList`, `Article`, `FAQPage`), dan gambar OG yang dibuat otomatis.
- Hampir semua komponen adalah Server Component. Hanya 3 komponen yang mengirim JavaScript ke browser.
- Fitur utama tetap berfungsi tanpa JavaScript (menu, FAQ, katalog).
- Aksesibilitas: skip link, `aria-label`, `aria-current`, `:focus-visible`, `prefers-reduced-motion`, dan teks
  alt yang deskriptif.
- Komentar di kode menjelaskan alasan di balik keputusan, sehingga mudah dipahami.
- Dependensi sedikit dan versinya dikunci.

## Batasan audit

- Kebenaran isi (data produk, artikel, klaim) tidak bisa dipastikan dari kode (lihat H4).
- Lighthouse dijalankan di lokal dengan emulasi HP. Angka di produksi (lewat CDN Vercel) biasanya lebih baik.
- Pengujian browser mencakup alur utama (menu, navigasi, font). Pengujian lintas browser dan pembaca layar belum
  dilakukan.
