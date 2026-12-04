import { describe, expect, it } from "vitest";
import { getDict } from "./dictionaries";

describe("catalog.count", () => {
  it("uses singular and plural in English", () => {
    expect(getDict("en").catalog.count(1)).toBe("1 product");
    expect(getDict("en").catalog.count(207)).toBe("207 products");
  });

  it("uses the same word in Indonesian", () => {
    expect(getDict("id").catalog.count(1)).toBe("1 produk");
    expect(getDict("id").catalog.count(207)).toBe("207 produk");
  });

  it("offers templates for the client-side counter", () => {
    expect(getDict("en").catalog.countTpl).toEqual({ one: "{n} product", many: "{n} products" });
  });
});
