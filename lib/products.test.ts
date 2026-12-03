import { describe, expect, it } from "vitest";
import { getCategories, getProducts } from "./products";

describe.each(["id", "en"] as const)("catalog data (%s)", (lang) => {
  const categories = getCategories(lang);
  const products = getProducts(lang);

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

it("has the same products in both languages", () => {
  const id = getProducts("id").map((p) => p.slug);
  const en = getProducts("en").map((p) => p.slug);
  expect(id).toEqual(en);
});
