import { describe, expect, it } from "vitest";
import { getDict } from "@/lib/dictionaries";
import { memoryCatalog } from "./data/memory";
import { buildSearchIndex, getSizePage, productCardPath, sizePages } from "./lib";

const [en, id, catEn, catId] = await Promise.all([
  memoryCatalog.listProducts("en"),
  memoryCatalog.listProducts("id"),
  memoryCatalog.listCategories("en"),
  memoryCatalog.listCategories("id"),
]);

describe("buildSearchIndex", () => {
  const index = buildSearchIndex(en, id, catEn, catId);

  it("has one entry per product", () => {
    expect(Object.keys(index)).toHaveLength(en.length);
  });

  it("includes both category names and the catalog code", () => {
    const words = index["adg-doff"];
    expect(words).toContain("ADG DOFF");
    expect(words).toContain("Screw-neck Spray Bottles");
    expect(words).toContain("Botol Spray Drat");
  });
});

describe("helpers", () => {
  it("finds size pages", () => {
    expect(getSizePage("20ml")?.size).toBe("20 ml");
    expect(getSizePage("30ml")?.size).toBe("30 ml");
    expect(getSizePage("31ml")).toBeUndefined();
  });

  // A size page with only a handful of bottles is a thin page for Google: keep it out of sizePages instead.
  it.each(sizePages.map((s) => [s.slug, s.size] as const))("size page %s has at least 10 models", (_slug, size) => {
    expect(id.filter((p) => p.sizes.includes(size)).length).toBeGreaterThanOrEqual(10);
  });

  // Every size page opens with its own text, so the size pages are not near-copies of one another.
  it.each(["id", "en"] as const)("every size page has its own intro text (%s)", (lang) => {
    const use = getDict(lang).meta.sizeUse;
    const texts = sizePages.map((s) => use[s.n]);
    texts.forEach((t) => expect(t?.length).toBeGreaterThan(60));
    expect(new Set(texts).size).toBe(sizePages.length);
  });

  it("points a product at its card on its category page", async () => {
    const p = (await memoryCatalog.findProduct("adg-doff", "id"))!;
    expect(productCardPath(p)).toBe("/catalog/screw-spray-bottles#adg-doff");
  });
});
