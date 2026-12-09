# Plan 3: Migrasi styling ke Tailwind CSS v4 dan shadcn/ui (kerangka)

**Tanggal:** 2026-12-02 (diperbarui 2026-12-09: halaman per produk sudah dihapus, ada kotak foto Google Drive di
katalog, dan Vercel Web Analytics sudah terpasang)

**Tujuan:** Mengganti CSS manual (`app/globals.css`) dengan Tailwind CSS v4 dan shadcn/ui sesuai
[ADR 0007](../adr/0007-tailwind-v4-dan-shadcn-ui.md), **tanpa perubahan tampilan yang tidak disengaja**.

**Status dokumen:** kerangka. Urutan, aturan, token, dan kriteria selesai sudah ditetapkan di sini. Kode per
komponen dilengkapi setelah Plan 2 di-merge, karena Plan 2 memindahkan semua komponen ke `features/...`.

**Prasyarat:** Plan 1 dan Plan 2 sudah di-merge, CI hijau, dan `npm run check:site` OK.

**Versi saat dokumen ditulis:** `tailwindcss@4.3.5`, `@tailwindcss/postcss@4.3.5`, `shadcn@4.23.1` (CLI),
`@playwright/test@1.65.2`. Periksa ulang versinya saat mulai, lalu pasang persis (`-E`).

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

- [ ] Tidak ada lagi CSS lama di luar `@theme`, `base`, dan `@utility`
- [ ] Screenshot test hijau untuk semua halaman dan kedua ukuran layar
- [ ] Lighthouse Accessibility ≥ hasil setelah Plan 1. Performance tidak turun lebih dari 3 poin.
- [ ] JavaScript yang dikirim ke browser tidak bertambah, kecuali dari komponen interaktif yang memang disengaja.
  Acuannya diukur setelah Vercel Web Analytics terpasang.
- [ ] `npm run check:site` OK (40 halaman)
- [ ] `typecheck`, `lint`, `format:check`, `test`, dan `build` hijau
- [ ] README menjelaskan token tema dan cara menambah komponen shadcn

## Yang dilengkapi saat plan ini ditulis lengkap

- Isi `tests/visual/pages.spec.ts` dan workflow CI `visual`
- Isi `@theme` dan variabel shadcn dalam bentuk kode
- Pemetaan class lama → class Tailwind per komponen, berdasarkan path setelah Plan 2
