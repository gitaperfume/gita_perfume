import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLang, langFromAcceptLanguage } from "@/lib/i18n";

/** First path segments that are not pages of the bilingual site (no language prefix). */
const NOT_LOCALIZED = new Set(["admin", "api"]);

// Every page lives under /id or /en. A request without a language prefix ("/", or an old link such as
// "/catalog") is redirected to the visitor's language: the language they picked with the switch (cookie),
// else their browser / device language (Accept-Language), else Indonesian.
// Search engine crawlers send no Accept-Language, so they land on Indonesian and find English via hreflang.
// Old product links (/products/<slug>) get their language here too, then app/(store)/[lang]/products sends
// them on to the product's card (Proxy cannot read the catalog: "use cache" does not run here).
export function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];
  if (isLang(first) || NOT_LOCALIZED.has(first)) return NextResponse.next();

  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  const lang = isLang(saved) ? saved : langFromAcceptLanguage(req.headers.get("accept-language"));
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // Skip Next internals, Vercel Analytics (/_vercel/insights), /api and /admin (not language-prefixed),
  // metadata routes (robots, sitemap, icons, OG image) and any file with an extension (photos, the Search
  // Console verification file).
  matcher: ["/((?!_next/|_vercel/|api/|admin/|admin$|opengraph-image|icon|apple-icon|.*\\..*).*)"],
};
