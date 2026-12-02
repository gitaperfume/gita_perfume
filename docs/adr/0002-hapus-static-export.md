# Architecture Decision Record (ADR) 0002: Hapus mode static export

**Tanggal:** 2026-12-02

Selama tahap mockup, situs bisa di-build sebagai file statis (`STATIC_EXPORT=1` → `out/`), lalu
`scripts/make-preview.mjs` mengubahnya menjadi salinan tanpa JavaScript yang bisa dibuka langsung dari disk.
Diputuskan **menghapus mode ini**, dan situs hanya di-deploy sebagai aplikasi Next.js di Vercel, karena:

- **Backend nantinya berada di dalam Next.js** (Server Actions, Route Handlers, database), termasuk admin dan
  login. Static export tidak punya server, jadi semua itu tidak bisa berjalan.
- **Security headers dan redirect bahasa butuh server.** `headers()` di `next.config` dan `proxy.ts` tidak berjalan
  di static export. Mendukung dua mode berarti setiap fitur baru harus dicek dua kali.
- Situs produksi memang sudah di Vercel. Versi tanpa JavaScript hanya diperlukan untuk presentasi mockup.

Rendering statis tetap dipakai: halaman publik tetap di-prerender dan disajikan dari CDN (ADR 0005). Yang dihapus
hanya opsi *tanpa server*.

## Konsekuensi

- Situs tidak bisa lagi dibuka dari disk atau di-host di hosting statis biasa.
- `generateStaticParams` di `app/[lang]/[...rest]/page.tsx` dihapus, karena hanya diperlukan oleh static export.
  URL yang tidak dikenal tetap menampilkan halaman 404.
