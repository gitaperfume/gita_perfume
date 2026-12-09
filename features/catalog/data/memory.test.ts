import { describe, expect, it } from "vitest";
import { memoryCatalog } from "./memory";

const data = {
  id: { categories: await memoryCatalog.listCategories("id"), products: await memoryCatalog.listProducts("id") },
  en: { categories: await memoryCatalog.listCategories("en"), products: await memoryCatalog.listProducts("en") },
};

describe.each(["id", "en"] as const)("catalog data (%s)", (lang) => {
  const { categories, products } = data[lang];

  it("has unique category slugs", () => {
    const slugs = categories.map((c) => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("has unique product slugs", () => {
    const slugs = products.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("puts every product in a category that exists", () => {
    const known = new Set(categories.map((c) => c.slug));
    expect(products.filter((p) => !known.has(p.category)).map((p) => p.slug)).toEqual([]);
  });

  it("gives every product at least one size", () => {
    expect(products.filter((p) => p.sizes.length === 0).map((p) => p.slug)).toEqual([]);
  });
});

it("has the same products in both languages", async () => {
  const id = (await memoryCatalog.listProducts("id")).map((p) => p.slug);
  const en = (await memoryCatalog.listProducts("en")).map((p) => p.slug);
  expect(id).toEqual(en);
});

it("finds a product and a category by slug, or null", async () => {
  expect((await memoryCatalog.findProduct("adg-doff", "id"))?.name).toBe("ADG Doff");
  expect(await memoryCatalog.findProduct("tidak-ada", "id")).toBeNull();
  expect((await memoryCatalog.findCategory("roll-on-bottles", "en"))?.name).toBe("Roll-on Bottles");
  expect(await memoryCatalog.findCategory("tidak-ada", "en")).toBeNull();
});
