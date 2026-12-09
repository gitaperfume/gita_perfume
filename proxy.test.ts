import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { config, proxy } from "./proxy";

const req = (path: string, headers: Record<string, string> = {}) =>
  new NextRequest(new URL(path, "http://localhost"), { headers });

describe("proxy", () => {
  it("lets language-prefixed paths through", () => {
    const res = proxy(req("/en/catalog"));
    expect(res.headers.get("location")).toBeNull();
  });

  it("sends / to Indonesian when the browser asks for nothing", () => {
    const res = proxy(req("/"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://localhost/id");
  });

  it("follows the browser language and keeps path and query", () => {
    const res = proxy(req("/catalog?q=30ml", { "accept-language": "en-US,en;q=0.9" }));
    expect(res.headers.get("location")).toBe("http://localhost/en/catalog?q=30ml");
    expect(res.headers.get("vary")).toBe("Accept-Language, Cookie");
  });

  it("prefers the language saved by the switch over the browser", () => {
    const res = proxy(req("/about", { "accept-language": "en", cookie: "NEXT_LOCALE=id" }));
    expect(res.headers.get("location")).toBe("http://localhost/id/about");
  });

  it.each(["/admin", "/admin/products", "/api/health"])("leaves %s alone", (path) => {
    const res = proxy(req(path, { "accept-language": "en" }));
    expect(res.headers.get("location")).toBeNull();
  });

  it("still redirects paths that only start with the same letters", () => {
    const res = proxy(req("/administrasi"));
    expect(res.headers.get("location")).toBe("http://localhost/id/administrasi");
  });

  it("gives old product links without a language their language first", () => {
    const res = proxy(req("/products/adg-doff"));
    expect(res.headers.get("location")).toBe("http://localhost/id/products/adg-doff");
  });
});

describe("proxy matcher", () => {
  const matches = (path: string) => new RegExp(`^${config.matcher[0]}$`).test(path);

  it.each(["/", "/catalog", "/id/catalog/30ml", "/products/adg-doff"])("runs on %s", (path) => {
    expect(matches(path)).toBe(true);
  });

  it.each(["/_vercel/insights/view", "/_next/static/x.js", "/api/health", "/admin", "/images/a.jpg"])(
    "skips %s",
    (path) => {
      expect(matches(path)).toBe(false);
    },
  );
});
