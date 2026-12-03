import { describe, expect, it } from "vitest";
import { serializeJsonLd } from "./jsonld";

describe("serializeJsonLd", () => {
  it("cannot close the script tag early", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("</script>");
    expect(out).not.toContain("<");
  });

  it("stays valid JSON with the same data", () => {
    const data = { "@type": "Store", name: "a < b", nested: { list: ["<x>"] } };
    expect(JSON.parse(serializeJsonLd(data))).toEqual(data);
  });
});
