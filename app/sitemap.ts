import type { MetadataRoute } from "next";
import { href, locales } from "@/lib/i18n";
import { getCategorySlugs, getProductSlugs } from "@/features/catalog/data";
import { getGuides } from "@/features/guides/data";
import { sizePages } from "@/features/catalog/lib";
import { site } from "@/lib/site";

type Freq = MetadataRoute.Sitemap[number]["changeFrequency"];
type Entry = [path: string, freq: Freq, priority: number, lastModified?: Date];

// Every page appears once per language (/id/..., /en/...), each listing its other-language versions
// as hreflang alternates so Google pairs them.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const [guides, categorySlugs, productSlugs] = await Promise.all([getGuides(), getCategorySlugs(), getProductSlugs()]);
  const u = (p: string) => `${site.url}${p}`;
  const pages: Entry[] = [
    ["/", "weekly", 1],
    ["/catalog", "weekly", 0.9],
    ["/about", "monthly", 0.6],
    ["/contact", "monthly", 0.7],
    ["/panduan", "weekly", 0.7],
    ...guides.map((g) => [`/panduan/${g.slug}`, "monthly", 0.7, new Date(`${g.updated}T00:00:00Z`)] as Entry),
    ...categorySlugs.map((slug) => [`/catalog/${slug}`, "weekly", 0.8] as Entry),
    ...sizePages.map((s) => [`/catalog/${s.slug}`, "weekly", 0.8] as Entry),
    ...productSlugs.map((slug) => [`/products/${slug}`, "monthly", 0.7] as Entry),
  ];
  return pages.flatMap(([path, changeFrequency, priority, lastModified]) =>
    locales.map((lang) => ({
      url: u(href(lang, path)),
      lastModified: lastModified ?? now,
      changeFrequency,
      priority,
      alternates: {
        languages: {
          ...Object.fromEntries(locales.map((l) => [l, u(href(l, path))])),
          "x-default": u(path === "/" ? "/" : href("id", path)),
        },
      },
    })),
  );
}
