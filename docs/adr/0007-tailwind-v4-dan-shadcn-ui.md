# Architecture Decision Record (ADR) 0007: Styling dengan Tailwind CSS v4 dan shadcn/ui

**Tanggal:** 2026-12-02

Saat ini semua komponen dibuat sendiri dengan CSS biasa dalam satu file `app/globals.css` (±490 baris), tanpa
library UI. Hasilnya ringan dan desainnya khas, tetapi developer berikutnya lebih terbiasa dengan **Tailwind
CSS** dan **shadcn/ui**, yang saat ini menjadi standar umum di ekosistem Next.js. Agar project mudah dirawat oleh
siapa pun yang melanjutkan, diputuskan memakai **Tailwind CSS v4 + shadcn/ui** untuk seluruh aplikasi, baik halaman
publik maupun admin nantinya.

Aturan yang menyertainya:

1. **Tampilan Gita dipertahankan.** Warna, font, dan radius saat ini dijadikan token tema Tailwind (`@theme`) dan
   variabel tema shadcn, jadi tampilannya tidak berubah menjadi gaya default shadcn.
2. **Server Component tetap menjadi default.** Komponen shadcn yang interaktif (Dialog, Select, Sheet, dan
   sejenisnya) hanya dipakai saat memang perlu interaksi, karena komponen tersebut mengirim JavaScript ke browser.
3. **Pola tanpa JavaScript yang sudah berjalan tidak diganti tanpa alasan.** Contohnya menu mobile dan FAQ yang
   memakai `<details>`. Keduanya cukup ditata ulang dengan class Tailwind.
4. **Migrasi dilakukan bertahap per fitur, dengan screenshot test** sebagai acuan, supaya tidak ada perubahan
   tampilan yang tidak disengaja (Plan 3).

## Opsi yang dipertimbangkan

- **Tetap CSS manual dan memecah `globals.css` per area.** Paling murah dan paling ringan, tetapi tidak sesuai
  kebiasaan tim yang akan melanjutkan. Ditolak.
- **Tailwind + shadcn hanya untuk admin, CSS manual untuk halaman publik.** Membuat dua sistem styling dalam satu
  repo. Ditolak demi konsistensi.

## Konsekuensi

- Semua `className` di sekitar 20 komponen ditulis ulang, dan `globals.css` lama dihapus bertahap.
- Bertambah dependensi `tailwindcss`, `@tailwindcss/postcss`, serta komponen shadcn yang disalin ke repo
  (`components/ui/`) dan utilitas `cn()`.
- Komponen shadcn adalah kode milik project (disalin, bukan di-install), jadi bebas diubah, tetapi pembaruan dari
  shadcn tidak masuk otomatis.
- Migrasi dikerjakan setelah Plan 1 dan Plan 2, supaya path komponen sudah final dan test serta CI sudah berjalan.
