# Architecture Decision Record (ADR) 0004: Routing dua bahasa tanpa library i18n

**Tanggal:** 2026-12-02

Situs memakai dua bahasa: Indonesia (default) dan Inggris. Diputuskan **tidak** memakai library seperti
`next-intl`. Bahasa ditangani dengan:

- segmen dinamis `[lang]` yang sekaligus menjadi root layout halaman publik,
- kamus teks berupa objek TypeScript di `lib/dictionaries.ts`,
- helper URL dan `hreflang` di `lib/i18n.ts`,
- `proxy.ts` yang mengarahkan path tanpa prefiks ke bahasa pengunjung (cookie `NEXT_LOCALE`, lalu
  `Accept-Language`, lalu `id`).

Pola ini mengikuti panduan internasionalisasi resmi Next.js. Alasannya: hanya ada dua bahasa, semua halaman
dirender di server sehingga tidak ada kamus yang dikirim ke browser, ada kendali penuh atas canonical, `hreflang`,
dan `x-default` untuk SEO, dan tipe kamus dicek TypeScript (`type Dict = typeof en`), sehingga terjemahan yang
terlewat menjadi error saat build.

## Konsekuensi

- Teks baru harus ditambahkan di objek `en` **dan** `id`. Build gagal kalau salah satunya terlewat.
- Belum ada format jamak atau ICU message. Fungsi kecil di kamus (misalnya `count(n)`) dipakai sebagai gantinya.
- Halaman yang tidak dua bahasa (admin, API) berada di luar `[lang]` dan dikecualikan di `proxy.ts` (ADR 0006).
- **Ditinjau ulang** kalau jumlah bahasa bertambah, atau kalau penerjemah perlu mengubah teks tanpa menyentuh
  kode.
