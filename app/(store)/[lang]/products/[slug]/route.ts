import { NextResponse, type NextRequest } from "next/server";
import { findProductCardPath } from "@/features/catalog/data";
import { href, isLang } from "@/lib/i18n";
import { cachedRedirect } from "../cached-redirect";

// Products no longer have their own page (client's request, 2026-11-30). Old product links, which Google may
// already have indexed, move permanently to the product's card on its category page
// (/id/products/adg-doff → /id/catalog/screw-spray-bottles#adg-doff). An unknown product goes to the catalog.
export async function GET(req: NextRequest, ctx: RouteContext<"/[lang]/products/[slug]">) {
  const { lang, slug } = await ctx.params;
  if (!isLang(lang)) return new NextResponse(null, { status: 404 });
  const path = await findProductCardPath(slug);
  return cachedRedirect(href(lang, path), req.url);
}
