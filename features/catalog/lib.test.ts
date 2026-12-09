import { describe, expect, it } from "vitest";
import { memoryCatalog } from "./data/memory";
import { buildSearchIndex, getSizePage, productTitle } from "./lib";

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

  it("builds the search title", async () => {
    const p = (await memoryCatalog.findProduct("adg-doff", "id"))!;
    expect(productTitle(p, "id")).toBe("ADG Doff, Botol Spray Parfum 30ml, 50ml, 100ml");
  });
});
