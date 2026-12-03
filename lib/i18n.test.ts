import { afterEach, describe, expect, it, vi } from "vitest";
import { alternates, href, isLang, langFromAcceptLanguage, rememberLang } from "./i18n";

describe("isLang", () => {
  it("accepts only the site languages", () => {
    expect(isLang("id")).toBe(true);
    expect(isLang("en")).toBe(true);
    expect(isLang("fr")).toBe(false);
    expect(isLang(undefined)).toBe(false);
  });
});

describe("href", () => {
  it("prefixes the language", () => {
    expect(href("id", "/")).toBe("/id");
    expect(href("en", "/catalog")).toBe("/en/catalog");
    expect(href("id", "/products/adg-doff")).toBe("/id/products/adg-doff");
  });
});

describe("alternates", () => {
  it("points x-default at / for the home page", () => {
    expect(alternates("en", "/")).toEqual({
      canonical: "/en",
      languages: { id: "/id", en: "/en", "x-default": "/" },
    });
  });

  it("points x-default at the Indonesian page elsewhere", () => {
    expect(alternates("en", "/catalog")).toEqual({
      canonical: "/en/catalog",
      languages: { id: "/id/catalog", en: "/en/catalog", "x-default": "/id/catalog" },
    });
  });
});

describe("langFromAcceptLanguage", () => {
  it.each([
    [null, "id"],
    ["", "id"],
    ["en-US,en;q=0.9,id;q=0.8", "en"],
    ["id-ID,id;q=0.9,en;q=0.8", "id"],
    ["ms-MY", "id"],
    ["in", "id"],
    ["fr-FR,de;q=0.9", "id"],
    ["id;q=0.5,en;q=0.8", "en"],
    ["en;q=0,id;q=0.5", "id"],
  ])("%j -> %s", (header, expected) => {
    expect(langFromAcceptLanguage(header)).toBe(expected);
  });
});

describe("rememberLang", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("writes the NEXT_LOCALE cookie for a year", () => {
    const doc = { cookie: "" };
    vi.stubGlobal("document", doc);
    rememberLang("en");
    expect(doc.cookie).toBe("NEXT_LOCALE=en; path=/; max-age=31536000; samesite=lax");
  });
});
