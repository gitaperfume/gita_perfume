# Architecture Decision Record (ADR) 0005: Rendering hybrid dengan Cache Components

**Tanggal:** 2026-12-02

Situs ke depannya akan memiliki backend dan admin di dalam Next.js. Diputuskan **tidak** membuat semua halaman
dinamis. Halaman yang isinya sama untuk semua pengunjung tetap **di-prerender dan disajikan dari CDN**, lalu
diperbarui per item saat datanya berubah. Hanya bagian yang berbeda per pengunjung yang dirender saat diminta.

Di Next 16, pola ini diwujudkan dengan **Cache Components** (`cacheComponents: true`, `'use cache'`, `cacheTag`,
`cacheLife`), bukan ISR model lama (`revalidate`, `dynamicParams`). Alasannya:

- Cache Components sudah menjadi default untuk project Next.js baru, dan menurut dokumentasi akan wajib di versi
  major berikutnya. Memakai model lama berarti harus migrasi lagi nanti.
- Bagian yang bergantung pada cookie (misalnya badge keranjang atau nama pengguna di header) bisa dibungkus
  `<Suspense>` tanpa membuat seluruh halaman menjadi dinamis. Di model lama, membaca cookie di layout membuat
  semua halaman dinamis.

| Bagian | Mode |
|---|---|
| Beranda, katalog, kategori, detail produk, panduan, about, contact | Prerender, cache per item (`cacheTag`) |
| Bagian per pengguna (nanti: login, keranjang) | Dinamis di dalam `<Suspense>` |
| Admin (nanti) | Dinamis, wajib login |

Uji coba di salinan: build berhasil setelah 3 penyesuaian, yaitu menghapus `dynamicParams` (3 halaman), menghapus
`dynamic = "force-static"` (sitemap, robots, gambar OG), dan meng-cache tahun di footer.

## `partialPrefetching: false`

Dengan `partialPrefetching: true`, URL produk, kategori, atau panduan yang **tidak ada** dijawab dengan status
**200** berisi halaman "tidak ditemukan" (*soft 404*), walaupun Next sudah menambahkan `noindex`. Dengan
`partialPrefetching: false`, URL tersebut kembali berstatus **404**. Keduanya sudah diuji di salinan. Karena situs
ini sangat bergantung pada SEO, dipilih `partialPrefetching: false`.

**Ditinjau ulang** saat upgrade ke Next.js 17 (opsi ini direncanakan dihapus), atau ketika Next.js sudah
mengembalikan status 404 untuk `notFound()` dengan Partial Prefetching aktif.

## Konsekuensi

- **Jumlah URL tidak dipengaruhi oleh pilihan ini.** Setiap produk tetap punya satu URL per bahasa, dan Google
  menemukannya lewat `sitemap.xml`. Satu sitemap memuat maksimal 50.000 URL. Lebih dari itu, dipakai
  `generateSitemaps`.
- **Waktu build** naik dari sekitar 25 detik menjadi sekitar 45 detik (462 → 479 entri, karena ada kerangka untuk
  URL yang belum diketahui). Kalau produk sudah ribuan, `generateStaticParams` cukup mengembalikan produk terlaris.
  Produk lainnya dibuat saat pertama kali dibuka.
- **Varian (ukuran, warna) tetap satu halaman produk**, tidak dipecah menjadi URL terpisah.
- **Katalog** masih merender semua produk dalam satu halaman. Paginasi atau pencarian di server diperlukan saat
  produk sudah ribuan. Halaman hasil filter diberi `noindex` atau canonical ke halaman kategori.
- Setiap perubahan data (nanti lewat admin) wajib memanggil `updateTag`/`revalidateTag` untuk tag terkait. Karena
  itu pemanggilannya diletakkan di fungsi tulis data, bukan di komponen.
- Nilai yang berubah saat runtime (misalnya `new Date()`) di Server Component harus berada di dalam `'use cache'`,
  di dalam `<Suspense>`, atau di Client Component. Kalau tidak, build gagal.

## Pembaruan 2026-12-09: halaman per produk dihapus

Atas permintaan klien (30 November 2026), produk tidak lagi punya halaman sendiri. Produk hanya tampil sebagai
kartu di halaman katalog, kategori, dan ukuran, dan kartunya langsung membuka WhatsApp. Karena itu "detail produk"
di tabel atas, serta poin soal URL produk dan varian di bagian Konsekuensi, untuk sementara tidak berlaku.

Link lama `/id/products/<slug>` dan `/en/products/<slug>` diarahkan (301) ke kartu produknya, misalnya
`/id/catalog/screw-spray-bottles#adg-doff`. Redirect ini dikerjakan oleh route handler di
`app/(store)/[lang]/products/`, bukan di `proxy.ts`, karena `'use cache'` tidak berjalan di Proxy sehingga Proxy
tidak bisa membaca katalog lewat `features/catalog/data`.
