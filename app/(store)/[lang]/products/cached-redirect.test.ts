import { describe, expect, it } from "vitest";
import { cachedRedirect, REDIRECT_CDN_CACHE } from "./cached-redirect";

describe("cachedRedirect", () => {
  const res = cachedRedirect("/id/catalog/screw-spray-bottles#adg-doff", "https://example.com/id/products/adg-doff");

  it("redirects permanently to the card on the same site", () => {
    expect(res.status).toBe(301);
    expect(res.headers.get("location")).toBe("https://example.com/id/catalog/screw-spray-bottles#adg-doff");
  });

  it("is cacheable on Vercel's CDN only", () => {
    expect(res.headers.get("vercel-cdn-cache-control")).toBe(REDIRECT_CDN_CACHE);
    expect(REDIRECT_CDN_CACHE).toMatch(/max-age=\d+/);
    // Anything that would stop Vercel from caching the response.
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(res.headers.get("cache-control") ?? "").not.toMatch(/private|no-store|no-cache/);
  });
});
