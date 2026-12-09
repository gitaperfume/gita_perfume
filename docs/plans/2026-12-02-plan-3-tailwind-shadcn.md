# Plan 3: Migrasi styling ke Tailwind CSS v4 dan shadcn/ui

**Tanggal:** 2026-12-02 (diperbarui 2026-12-09: halaman per produk sudah dihapus, ada kotak foto Google Drive di
katalog, dan Vercel Web Analytics sudah terpasang. Diperbarui lagi 2026-12-09: fase 1–5 sudah dikerjakan, lihat
[Hasil pelaksanaan](#hasil-pelaksanaan-2026-12-09))

**Tujuan:** Mengganti CSS manual (`app/globals.css`) dengan Tailwind CSS v4 dan shadcn/ui sesuai
[ADR 0007](../adr/0007-tailwind-v4-dan-shadcn-ui.md), **tanpa perubahan tampilan yang tidak disengaja**.

**Status:** fase 1–5 selesai di branch `staging` (belum di-merge ke `main`). Fase 0 (screenshot test Playwright
dan job CI `visual`) **belum** dikerjakan. Sebagai gantinya, tampilan dibandingkan lewat screenshot manual
sebelum dan sesudah migrasi.

**Prasyarat:** Plan 1 dan Plan 2 sudah di-merge, CI hijau, dan `npm run check:site` OK.

**Versi yang terpasang:** `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `class-variance-authority@0.7.1`,
`cn@0.5.2`, `@radix-ui/react-slot@1.5.3`. CLI shadcn yang dipakai `shadcn@4.24.1`. `@playwright/test` belum
dipasang (Fase 0).

---

## Hasil pelaksanaan (2026-12-09)

Migrasi dikerjakan dulu di salinan terpisah (worktree) dari `staging` di commit `8af62f0`, diukur, lalu
diterapkan ke `staging` setelah semua pengecekan hijau.

### Yang berbeda dari rencana

- **Sekaligus, bukan satu PR per fase.** Fase 1–5 dikerjakan dalam satu putaran, dan CSS lama dihapus seluruhnya
  di akhir.
- **Fase 0 dilewati.** Belum ada Playwright, baseline Linux, atau job CI `visual`. Sebagai penggantinya,
  11 halaman di dua lebar layar (390 dan 1280 px) ditambah menu mobile terbuka, total 23 screenshot, dibandingkan
  sebelum dan sesudah. Tinggi semua halaman sama persis, dan selisih piksel paling besar 0,11% per halaman. Hampir
  semuanya dari foto (AVIF dan ukuran gambar yang lebih kecil di HP), sisanya beberapa piksel teks judul karena
  font Cormorant 600 sekarang file statis. Dua selisih yang tidak disengaja ketemu dan sudah diperbaiki: teks
  tombol naik 1 px dan placeholder form jadi lebih pucat.
- **shadcn memakai base Radix, bukan Base UI** (bawaan CLI). Button di Base UI adalah Client Component, jadi akan
  mengirim JavaScript untuk setiap tombol.
- **Tambahan dari CLI shadcn dibuang:** `tw-animate-css`, `lucide-react`, paket `radix-ui`, dan import
  `shadcn/tailwind.css`.
- **Komponen shadcn yang dipakai:** `button`, `input`, `textarea`, `label`, `native-select`, dan `table`, semuanya
  di `components/ui/`. `card` dan `badge` tidak ditambahkan karena tidak dibutuhkan. Beberapa disesuaikan supaya
  tetap Server Component:
  - `label` jadi `<label>` biasa, karena versi Radix-nya Client Component.
  - `table` tanpa `"use client"`.
  - `native-select` memakai panah bawaan browser, tanpa library ikon.
- **Komponen bersama baru:** `components/Stats.tsx`, `CtaBand.tsx`, `NoteBox.tsx`, dan `Faq.tsx`, untuk blok yang
  sebelumnya berulang di beberapa halaman.
- **Daftar class yang berulang** disimpan di `lib/styles.ts` dan digabung dengan `cn()` (`lib/utils.ts`) hanya di
  Server Component. Client Component memakai string biasa, supaya penggabung class tidak ikut terkirim ke browser.
- **Nama variabel font diganti** jadi `--font-cormorant`, `--font-cormorant-italic`, dan `--font-jost`, karena nama
  lama bentrok dengan `--font-serif`/`--font-sans` milik Tailwind. Teks serif miring wajib memakai
  `font-serif-italic`. Kalau hanya `italic`, browser akan memiringkan font tegak secara palsu.
- **Breakpoint kustom:** `sm` 641, `md` 861, `lg` 1025, dan `nav` 1101 px. Breakpoint ini selalu dipakai sebagai
  `max-sm:` … `max-nav:` supaya sama persis dengan media query `max-width` yang lama. Hati-hati: `md` di sini 861 px,
  bukan 768 px seperti bawaan Tailwind. Sudah dicatat di README.
- **Token tambahan** di luar tabel Fase 2: `--color-gold-light` (emas untuk latar gelap), `--color-shopee`,
  `--shadow-card`, `--shadow-guide`, `--shadow-contact`, dan `--spacing-gutter`. Lebar kontainer memakai
  `--container-site` (class `max-w-site`).
- **Utility kustom:** `photo-grade`, `photo-wash`, `product-shot`, dan `photo-bronze`.

### Perbaikan performa yang ikut dikerjakan

- **Gambar utama** (hero beranda, foto header halaman tentang, dan cover panduan): `priority` diganti
  `loading="eager"` + `fetchPriority="high"`, dan `sizes` diperkecil. Untuk hero: `(max-width: 860px) 360px, 480px`.
  Sengaja tanpa `vw`, karena dengan `vw` `next/image` membuang semua lebar di bawah 640 dari `srcset`.
- **AVIF:** `images.formats` sekarang AVIF lalu WebP.
- **Font:** Cormorant tegak hanya memakai berat 600 (file statis 23 KB), sedangkan versi miring dimuat terpisah
  (500 dan 600). Total font per halaman turun dari 102,7 KB ke 88,6 KB. Percobaan `preload: false` untuk font
  miring tidak memberi hasil (Speed Index malah sedikit memburuk dan logo terlihat berganti font), jadi semua font
  tetap di-preload.
- **`experimental.inlineCss` dicoba dan tidak dipakai.** Hasilnya lebih lambat di semua halaman, karena CSS
  terkirim dua kali (di tag `<style>` dan di payload React).

### Hasil Lighthouse (build produksi lokal, median 3 kali)

Mobile, sebelum → sesudah:

| Halaman | Performance | FCP | LCP | TBT | TTI |
|---|---|---|---|---|---|
| `/id` | 98 → 100 | 0,93 → 0,92 s | **2,05 → 1,52 s** | 99 → 87 ms | 3,66 → 3,69 s |
| `/id/catalog` | 99 → 99 | 1,10 → 1,10 s | 1,10 → 1,10 s | 130 → 137 ms | 3,59 → 3,60 s |
| `/id/catalog/screw-spray-bottles` | 100 → 99 | 0,92 → 0,92 s | 0,92 → 0,92 s | 50 → 100 ms | 3,52 → 3,51 s |
| Artikel panduan | 99 → 100 | 0,91 → 0,92 s | **2,04 → 1,67 s** | 48 → 41 ms | 3,35 → 3,26 s |
| `/id/about` | 97 → 100 | 0,77 → 0,92 s | **2,57 → 1,74 s** | 63 → 58 ms | 3,47 → 3,70 s |
| `/id/contact` | 98 → 100 | 0,77 → 0,92 s | 0,77 → 0,92 s | 171 → 49 ms | 3,99 → 3,97 s |

Desktop: Performance 100 di semua halaman, LCP 0,26–0,42 s, TTI 0,31–0,81 s. Accessibility tetap 100 (kontak 97).
Best Practices 96 dan SEO 69 hanya terjadi di lokal: script Vercel Analytics 404 di lokal, dan build lokal sengaja
`noindex`.

Ukuran yang dikirim (terkompresi):

| | Sebelum | Sesudah |
|---|---|---|
| HTML `/id` | 18,5 KB | 23,8 KB |
| HTML katalog | 53,9 KB | 59,7 KB |
| CSS | 8,2 KB | 10,7 KB |
| JavaScript | 157 KB | 158 KB |
| Font | 102,7 KB | 88,6 KB |
| Gambar `/id` | 229 KB | 134 KB |
| Gambar about | 363 KB | 199 KB |

**Cara membaca hasilnya:**

- **Yang mempercepat adalah perbaikan gambar, bukan Tailwind.** LCP di beranda, panduan, dan tentang turun
  0,4–0,8 detik, dan ukuran gambar turun 40–45%.
- **Tailwind sedikit menambah ukuran HTML**, karena daftar class muncul dua kali: di HTML dan di payload React. Di
  halaman tentang dan kontak, tambahan ini membuat HTML melewati ±14 KB, sehingga di simulasi mobile butuh satu
  round trip lagi (FCP 0,77 → 0,92 s).
- **Target "semua halaman di bawah 0,8 detik" hanya tercapai di desktop.** Di mobile, FCP sudah mentok di sekitar
  0,77–0,92 s (round trip HTML, CSS, dan font di simulasi 4G lambat). TTI 3,3–4 detik berasal dari runtime
  Next.js/React (±150 KB terkompresi) yang dijalankan dengan CPU 4× lebih lambat, dan tidak berubah oleh migrasi
  ini. Untuk mencapai 0,8 detik, sebagian besar JavaScript itu harus dihilangkan, dan itu tidak sepadan.
- Semua angka ini dari lab. Ukuran yang lebih jujur adalah data lapangan dari Vercel Speed Insights atau Core Web
  Vitals di Search Console.

### Pengecekan

`typecheck`, `lint`, `format:check`, `test` (77/77), `build` (62 halaman statis), dan `check:site` (40 halaman,
277 link) semuanya hijau, baik di salinan maupun setelah diterapkan ke `staging`.

## Prinsip

1. **Screenshot acuan dulu, migrasi kemudian.** Tanpa acuan, perubahan tampilan kecil (jarak, warna, ukuran font)
   tidak akan terlihat.
2. **Bertahap per fitur, satu PR per fase.** CSS lama dan Tailwind hidup berdampingan selama migrasi. CSS lama
   untuk satu bagian baru dihapus setelah bagian itu selesai dimigrasi.
3. **Token Gita, bukan default shadcn.** Warna, font, dan radius dipetakan ke `@theme` dan ke variabel tema shadcn.
4. **Server Component tetap default.** Komponen shadcn interaktif hanya dipakai bila perlu interaksi. Pola
   `<details>` (menu mobile, FAQ) dipertahankan dan cukup ditata ulang dengan class Tailwind.
5. **Aksesibilitas tidak boleh turun.** Lighthouse Accessibility minimal sama dengan setelah Plan 1.

---

## Fase 0: Screenshot test sebagai acuan

- Pasang Playwright (`@playwright/test`), lalu buat `tests/visual/pages.spec.ts` dengan `toHaveScreenshot()`.
- Halaman: `/id`, `/id/catalog`, `/id/catalog/screw-spray-bottles`, `/id/catalog/30ml`, `/id/panduan`, satu
  artikel panduan, `/id/about`, `/id/contact`, halaman 404, serta `/en` dan `/en/catalog/screw-spray-bottles`
  untuk teks Inggris yang lebih panjang. Produk tidak punya halaman sendiri lagi (`/id/products/...` hanya redirect),
  jadi tampilan produk cukup dites lewat kartunya di halaman kategori.
- Dua ukuran layar: HP 390×844 dan desktop 1280×800. Tambah satu skenario menu mobile dalam keadaan terbuka.
- Screenshot halaman penuh (`fullPage: true`), dengan animasi dimatikan (`animations: "disabled"`) dan toleransi
  kecil (misalnya `maxDiffPixelRatio: 0.01`).
- **Baseline dibuat di Linux** (di CI, atau lewat image Docker resmi Playwright), karena rendering font di Windows
  berbeda dan akan membuat test selalu gagal di CI.
- Tambahkan job CI terpisah `visual` yang menjalankan `next build`, `next start`, lalu `playwright test`.

**Selesai bila:** baseline tersimpan di repo dan job `visual` hijau di `main`.

## Fase 1: Pasang Tailwind v4 (tanpa mengubah tampilan)

- Pasang `tailwindcss` dan `@tailwindcss/postcss`, lalu buat `postcss.config.mjs`.
- Di `app/globals.css`, tambahkan `@import "tailwindcss";` di paling atas. CSS lama dibiarkan **di luar layer**,
  sehingga selama migrasi tetap mengalahkan utility Tailwind (CSS tanpa layer selalu menang atas
  `@layer utilities`).
- Bandingkan preflight Tailwind dengan reset yang sudah ada di `globals.css` (box-sizing, margin heading, gambar,
  tombol). Kalau ada selisih tampilan, sesuaikan di layer `base` sampai screenshot test hijau.

**Selesai bila:** screenshot test hijau tanpa memperbarui baseline.

## Fase 2: Token tema

Pemetaan dari `:root` di `app/globals.css` (setelah Plan 1 Task 11):

| Variabel sekarang | Nilai | Token Tailwind (`@theme`) | Variabel shadcn |
|---|---|---|---|
| `--bg` | `#f7f2ea` | `--color-cream` | `--background` |
| `--surface` | `#fffdf9` | `--color-surface` | `--card`, `--popover` |
| `--tint` | `#efe7da` | `--color-tint` | `--muted`, `--secondary` |
| `--ink` | `#1f1b16` | `--color-ink` | `--foreground`, `--primary` |
| `--muted` | `#6b6258` | `--color-ink-muted` | `--muted-foreground` |
| `--line` | `#e2d8c8` | `--color-line` | `--border`, `--input` |
| `--gold` | `#75582f` | `--color-gold` | `--ring`, `--accent-foreground` |
| `--gold-2` | `#b08a4a` | `--color-gold-soft` | — |
| `--dark` | `#1f1b16` | `--color-dark` | — |
| `--wa` | `#25d366` | `--color-whatsapp` | — |
| `--radius` | `14px` | `--radius-card` | `--radius` |
| `--serif` (font) | Cormorant Garamond via `next/font` | `--font-serif` | — |
| `--sans` (font) | Jost via `next/font` | `--font-sans` | — |
| `--container` | `1180px` | `--container-site` | — |

Breakpoint mengikuti media query yang dipakai sekarang (termasuk menu yang berganti di ±1100px) dan dicatat
sebagai `--breakpoint-*`.

**Selesai bila:** semua token tersedia sebagai class (`bg-cream`, `text-ink`, `font-serif`, `rounded-card`, …), dan
screenshot test tetap hijau.

## Fase 3: shadcn/ui

- Jalankan `npx shadcn@latest init`. Ini membuat `components.json`, `lib/utils.ts` (`cn()`), dan variabel tema.
  Isi variabel tema sesuai tabel di Fase 2.
- Komponen hanya ditambahkan saat dibutuhkan oleh fase migrasi: kandidat awal `button`, `input`, `textarea`,
  `label`, `badge`, `card`, dan `table`.
- `Sheet`/`Dialog` untuk menu mobile **tidak** dipakai, kecuali ada kebutuhan baru yang tidak bisa dipenuhi
  `<details>`.
- Komponen shadcn disimpan di `components/ui/` (lintas fitur).

## Fase 4: Migrasi per fitur

Urutan (satu PR per baris, screenshot test hijau di setiap PR):

| # | Bagian | File utama | Catatan |
|---|---|---|---|
| 1 | Kerangka bersama | `components/Header`, `Footer`, `MobileMenu`, `Breadcrumbs`, `LangSwitch` | Tampil di semua halaman, jadi dikerjakan paling awal |
| 2 | Katalog | `features/catalog/components/*` | `ProductCard` (termasuk tulisan "Tanya harga via WhatsApp" dan sorotan `:target` saat dibuka dari link produk lama), `DrivePhotos`, chip kategori, kotak pencarian |
| 3 | Panduan | `features/guides/components/*`, halaman panduan | Tipografi artikel, daftar isi, tabel (`table`), FAQ `<details>` |
| 4 | Beranda dan perusahaan | `app/(store)/[lang]/page.tsx`, `features/company/components/*` | Hero, kategori, showroom, gudang, pengiriman, logo klien |
| 5 | About, contact, error | Halaman terkait, `features/enquiry/components/WaForm` | Form memakai `input`, `textarea`, `label`, `button` |

Di setiap baris: ganti class, hapus aturan CSS lama yang sudah tidak dipakai, jalankan screenshot test, lalu
perbarui baseline **hanya** untuk perubahan yang disengaja dan sebutkan alasannya di deskripsi PR.

## Fase 5: Bersih-bersih

- `app/globals.css` hanya berisi `@import "tailwindcss";`, `@theme`, variabel shadcn, dan sedikit gaya `base`.
- Efek khusus foto (warm grade, cream wash pada foto produk) dipindah ke utility kustom (`@utility`) dengan nama
  yang jelas.
- Hapus class yang tidak dipakai. Pastikan tidak ada `className` lama tersisa di JSX.

## Kriteria selesai

- [x] Tidak ada lagi CSS lama di luar `@theme`, `base`, dan `@utility` (`app/globals.css` turun dari 1964 ke 197
  baris, dan tidak ada `className` lama di JSX)
- [ ] Screenshot test hijau untuk semua halaman dan kedua ukuran layar. **Belum:** baru dibandingkan secara manual
  (lihat Hasil pelaksanaan). Test Playwright dan baseline Linux masih harus dibuat.
- [x] Lighthouse Accessibility ≥ hasil setelah Plan 1 (100, kontak 97). Performance tidak turun lebih dari 3 poin
  (turun paling banyak 1 poin, di halaman kategori).
- [x] JavaScript yang dikirim ke browser tidak bertambah (157 → 158 KB terkompresi)
- [x] `npm run check:site` OK (40 halaman)
- [x] `typecheck`, `lint`, `format:check`, `test`, dan `build` hijau
- [x] README menjelaskan token tema dan cara menambah komponen shadcn (bagian *Styling*)

## Sisa pekerjaan dan catatan

- **Fase 0:** buat `tests/visual/pages.spec.ts`, baseline di Linux, dan job CI `visual`. Screenshot pembanding
  yang sekarang baru dari Chrome di Windows, dua lebar layar. Hover, fokus, lebar di antara breakpoint, dan
  browser lain belum dicek.
- **Halaman katalog membengkak:** sekitar 1 MB sebelum dikompresi (60 KB terkompresi) untuk 207 kartu, karena
  daftar class setiap kartu terulang dua kali. Bisa dirampingkan dengan memendekkan class kartu, atau dengan
  membagi katalog per halaman.
- **FCP tentang dan kontak:** sekarang lewat 1–2 KB (terkompresi) dari batas satu round trip. Merampingkan class
  header dan footer bisa mengembalikan 0,15 detik itu.
- **`cn@0.5.2` masih pre-1.0** (bawaan shadcn yang baru). Ada dua keanehan:
  - Tidak mengenali ukuran kustom tema, misalnya `max-w-site` dan `max-w-[820px]` sama-sama dipertahankan.
  - Membuang line-height yang ditulis sebelum ukuran font. Pakai bentuk `text-[x]/[normal]` untuk menghindarinya.
- **Setiap `shadcn add` perlu dicek.** CLI-nya akan menambahkan lagi `lucide-react` (masih tercatat sebagai
  library ikon di `components.json`), import CSS tambahan, dan variabel warna bawaan. Beberapa komponennya juga
  Client Component.
- **TTI desktop `/id` naik** dari 0,43 ke 0,79 detik (konsisten di 3 kali ukur). Katalog berganti-ganti antara
  0,3 dan 0,78 detik, baik sebelum maupun sesudah. Penyebabnya belum dipastikan.
- **AVIF di Vercel:** proses transform pertama lebih lambat dan lebih mahal (setelah itu di-cache). Perlu dicek
  terhadap batas Image Optimization di paket Vercel.
- **Peringatan LCP di mode dev:** `next dev` memperingatkan bahwa `/images/hero.jpg` adalah LCP tanpa
  `loading="eager"`. Ini salah alarm. Foto yang sama juga dipakai sebagai cover panduan pertama (lazy) di bagian
  bawah beranda, dan Next.js mencatat gambar berdasarkan URL, sehingga catatan cover menimpa catatan hero. Hero-nya
  sendiri sudah `eager` + `fetchPriority="high"`. Peringatan ini akan hilang kalau panduan itu diberi foto cover
  sendiri.
