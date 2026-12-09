import { describe, expect, it } from "vitest";
import { guides } from "./seed";
import type { GuideText } from "./types";
import { memoryCatalog } from "@/features/catalog/data/memory";
import { sizePages } from "@/features/catalog/lib";

const categories = await memoryCatalog.listCategories("en");
const products = await memoryCatalog.listProducts("en");

// Every page path a guide may link to (without the /id or /en prefix).
const sitePaths = new Set<string>([
  "/",
  "/catalog",
  "/about",
  "/contact",
  "/panduan",
  ...guides.map((g) => `/panduan/${g.slug}`),
  ...categories.map((c) => `/catalog/${c.slug}`),
  ...sizePages.map((s) => `/catalog/${s.slug}`),
  ...products.map((p) => `/products/${p.slug}`),
]);

/** All text of one language version of a guide, where [text](/path) links can appear. */
function texts(t: GuideText): string[] {
  return [
    t.intro,
    ...t.sections.flatMap((s) => [...(s.p ?? []), ...(s.list ?? []), ...(s.after ?? []), ...(s.table ?? []).flat()]),
    ...t.faq.map((f) => f.a),
  ];
}

describe("guides data", () => {
  it("has unique slugs", () => {
    const slugs = guides.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it.each(guides.map((g) => [g.slug, g] as const))("%s links only to pages that exist", (_slug, g) => {
    const links = [...texts(g.id), ...texts(g.en)].flatMap((s) => [...s.matchAll(/\]\((\/[^)#]*)/g)].map((m) => m[1]));
    const broken = [...links, ...g.catalog].filter((p) => !sitePaths.has(p));
    expect(broken).toEqual([]);
  });
});
