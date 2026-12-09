# Architecture Decision Record (ADR) 0001: Upgrade ke Next.js 16

**Tanggal:** 2026-12-02

Project berjalan di Next.js 15.5. Diputuskan naik ke **Next.js 16.4.6** sekarang, sebelum ada backend dan fitur
baru, karena:

- **Menutup kerentanan dependensi.** `npm audit` di Next 15.5 melaporkan 3 kerentanan (2 high: `postcss` dan
  `sharp`). Di Next 16.4.6 hasilnya 0.
- **`next lint` sudah dihapus** di Next 16, sementara script `lint` saat ini masih memanggilnya. Lint memang harus
  dipindah ke ESLint CLI.
- Perubahan kecil sekarang jauh lebih murah daripada migrasi setelah ada database dan admin.

Upgrade sudah dicoba di salinan repo. Perubahan kode yang wajib hanya mengganti `middleware.ts` menjadi `proxy.ts`
(fungsi `middleware` menjadi `proxy`), ditambah atribut `data-scroll-behavior="smooth"` supaya perilaku scroll
tetap sama. `next build` berhasil tanpa perubahan lain, karena semua halaman sudah memakai `params` async.

## Konsekuensi

- **Node.js** ditetapkan `^22.13.0` (`engines` + `.nvmrc`). Next 16 butuh minimal 20.9, sedangkan ESLint dan
  Vitest versi terbaru butuh 22.12/22.13. Dukungan Node 22 berakhir April 2027, jadi upgrade ke Node 24 perlu
  dijadwalkan sebelum itu.
- **`proxy` selalu berjalan di runtime Node.js** (edge tidak didukung). Ini tidak masalah, karena proxy hanya
  membaca cookie dan header `Accept-Language`.
- **ESLint 9, belum 10.** Beberapa plugin di dalam `eslint-config-next` (`eslint-plugin-react`, `-import`,
  `-jsx-a11y`) belum mencantumkan ESLint 10 di peer dependency, sehingga instalasi memunculkan peringatan
  ERESOLVE. ESLint 9.39.x terpasang bersih. Naik ke ESLint 10 setelah plugin-plugin tersebut menyusul.
- **Aturan baru `eslint-plugin-react-hooks`** menandai dua pola di `CatalogSearch` dan `LangSwitch`. Keduanya
  diperbaiki sebagai bagian dari upgrade.
- **Turbopack menjadi bundler default.** Tidak ada konfigurasi webpack, jadi tidak ada yang perlu diubah.
- Cache Components diaktifkan sebagai langkah terpisah (ADR 0005). React Compiler belum diaktifkan.
