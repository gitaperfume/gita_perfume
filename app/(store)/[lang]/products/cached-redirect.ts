import { NextResponse } from "next/server";

/**
 * How long Vercel's CDN keeps an old-product-link redirect: 1 day fresh, then up to 7 more days served while it
 * refreshes in the background. Within that time the redirect is answered by the CDN without running a function.
 * If a product moves to another category, its old link may point at the old category for up to a day.
 * Vercel-CDN-Cache-Control only affects Vercel's CDN: it is not sent to browsers and does not clash with the
 * Cache-Control header Next.js manages.
 */
export const REDIRECT_CDN_CACHE = "max-age=86400, stale-while-revalidate=604800";

/** Permanent (301) redirect to `path` on the same site, cached on Vercel's CDN. */
export function cachedRedirect(path: string, base: string | URL) {
  const res = NextResponse.redirect(new URL(path, base), 301);
  res.headers.set("Vercel-CDN-Cache-Control", REDIRECT_CDN_CACHE);
  return res;
}
