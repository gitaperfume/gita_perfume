// Security headers for every response. HSTS is not set here: Vercel already sends it for
// HTTPS domains. A Content-Security-Policy is a separate task (Google Maps embed, wa.me links).
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  // ADR 0005. partialPrefetching stays off so unknown slugs answer 404, not 200 (soft 404).
  cacheComponents: true,
  partialPrefetching: false,
  trailingSlash: false,
  // AVIF first (smaller files), WebP for browsers without AVIF support.
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
