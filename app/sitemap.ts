import type { MetadataRoute } from "next";
import { href, locales } from "@/lib/i18n";
import { getCatalogUpdated, getCategorySlugs } from "@/features/catalog/data";
import { getGuides } from "@/features/guides/data";
import { sizePages } from "@/features/catalog/lib";
import { site } from "@/lib/site";

/**
 * When the text of these pages last changed ("YYYY-MM-DD"). Update the date together with the text.
 * lastmod must only move when a page really changes: a date that changes on every deploy teaches Google to ignore
 * it, and then a real update is not picked up any faster.
 */
const pageUpdated = {
  home: "2026-12-10",
  about: "2026-12-09",
  contact: "2026-12-10",
};

/** The later of two or more "YYYY-MM-DD" dates. */
const latest = (...dates: string[]) => dates.reduce((a, b) => (b > a ? b : a));

// Every page appears once per language (/id/..., /en/...), each listing its other-language versions
// as hreflang alternates so Google pairs them. changefreq and priority are left out: Google ignores both.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [guides, categorySlugs, catalog] = await Promise.all([getGuides(), getCategorySlugs(), getCatalogUpdated()]);
  const newestGuide = latest(...guides.map((g) => g.updated));
  const u = (p: string) => `${site.url}${p}`;
  const pages: [path: string, updated: string][] = [
    // The home page also shows featured products and the newest guides.
    ["/", latest(pageUpdated.home, catalog, newestGuide)],
    // The catalog page ends with the newest guides.
    ["/catalog", latest(catalog, newestGuide)],
    ["/about", pageUpdated.about],
    ["/contact", pageUpdated.contact],
    ["/panduan", newestGuide],
    ...guides.map((g) => [`/panduan/${g.slug}`, g.updated] as [string, string]),
    ...categorySlugs.map((slug) => [`/catalog/${slug}`, catalog] as [string, string]),
    ...sizePages.map((s) => [`/catalog/${s.slug}`, catalog] as [string, string]),
  ];
  return pages.flatMap(([path, updated]) =>
    locales.map((lang) => ({
      url: u(href(lang, path)),
      lastModified: new Date(`${updated}T00:00:00Z`),
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [l, u(href(l, path))])),
          "x-default": u(path === "/" ? "/" : href("id", path)),
        },
      },
    })),
  );
}
