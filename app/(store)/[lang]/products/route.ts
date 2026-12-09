import { NextResponse, type NextRequest } from "next/server";
import { href, isLang } from "@/lib/i18n";
import { cachedRedirect } from "./cached-redirect";

// /id/products and /en/products: there is no product list page any more, the catalog is (see ./[slug]/route.ts).
export async function GET(req: NextRequest, ctx: RouteContext<"/[lang]/products">) {
  const { lang } = await ctx.params;
  if (!isLang(lang)) return new NextResponse(null, { status: 404 });
  return cachedRedirect(href(lang, "/catalog"), req.url);
}
