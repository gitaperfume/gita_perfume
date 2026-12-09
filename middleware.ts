import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, isLang, langFromAcceptLanguage } from "@/lib/i18n";
import { productCardPath } from "@/lib/products";

// Every page lives under /id or /en. A request without a language prefix ("/", or an old link such as
// "/catalog") is redirected to the visitor's language: the language they picked with the switch (cookie),
// else their browser / device language (Accept-Language), else Indonesian.
// Search engine crawlers send no Accept-Language, so they land on Indonesian and find English via hreflang.
export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  const visitorLang = () => (isLang(saved) ? saved : langFromAcceptLanguage(req.headers.get("accept-language")));

  // Products no longer have their own page. Old product links (/id/products/x, /en/products/x, /products/x),
  // which Google may already have indexed, move permanently to the product's card on its category page.
  const old = pathname.match(/^\/(?:(id|en)\/)?products(?:\/([^/]+))?\/?$/);
  if (old) {
    const url = req.nextUrl.clone();
    const [path, hash] = productCardPath(safeDecode(old[2] ?? "")).split("#");
    url.pathname = `/${old[1] ?? visitorLang()}${path}`;
    url.search = "";
    url.hash = hash ?? "";
    return NextResponse.redirect(url, 301);
  }

  if (isLang(first)) return NextResponse.next();

  const lang = visitorLang();
  const url = req.nextUrl.clone();
  url.pathname = `/${lang}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307);
  res.headers.set("Vary", "Accept-Language, Cookie");
  return res;
}

export const config = {
  // Skip Next internals, Vercel Analytics (/_vercel/insights), metadata routes (robots, sitemap, icons, OG image) and any file with an extension
  // (photos, the Search Console verification file).
  matcher: ["/((?!_next/|_vercel/|api/|opengraph-image|icon|apple-icon|.*\\..*).*)"],
};

function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
