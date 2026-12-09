import { describe, expect, it } from "vitest";
import { memoryCatalog } from "./data/memory";
import { buildSearchIndex, getSizePage, productCardPath } from "./lib";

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
    expect(getSizePage("30ml")?.size).toBe("30 ml");
    expect(getSizePage("31ml")).toBeUndefined();
  });

  it("points a product at its card on its category page", async () => {
    const p = (await memoryCatalog.findProduct("adg-doff", "id"))!;
    expect(productCardPath(p)).toBe("/catalog/screw-spray-bottles#adg-doff");
  });
});
