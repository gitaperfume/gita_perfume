import { describe, expect, it } from "vitest";
import { memoryCatalog } from "./data/memory";
import { driveCatalog, driveFoldersFor, drivePageSlugs } from "./drive";
import { sizePages } from "./lib";

const categories = await memoryCatalog.listCategories("en");
const pageSlugs = new Set([...categories.map((c) => c.slug), ...sizePages.map((s) => s.slug)]);

describe("Google Drive photo folders", () => {
  // A renamed category would otherwise silently lose its Drive links.
  it.each(drivePageSlugs)("%s is a category or size page", (slug) => {
    expect(pageSlugs.has(slug)).toBe(true);
  });

  it("links only to Google Drive folders", () => {
    const urls = [driveCatalog, ...drivePageSlugs.flatMap((s) => driveFoldersFor(s).map((f) => f.url))];
    for (const url of urls) expect(url).toMatch(/^https:\/\/drive\.google\.com\/drive\/folders\/[\w-]+$/);
  });

  it("has no folders for the whole catalog or an unknown page", () => {
    expect(driveFoldersFor(undefined)).toEqual([]);
    expect(driveFoldersFor("100ml")).toEqual([]);
  });
});
