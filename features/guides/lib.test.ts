import { describe, expect, it } from "vitest";
import { anchor, formatDate, plain } from "./lib";

describe("plain", () => {
  it("removes bold and link markup", () => {
    expect(plain("**Botol** kaca, lihat [katalog](/catalog).")).toBe("Botol kaca, lihat katalog.");
  });
});

describe("anchor", () => {
  it("turns a heading into a URL fragment", () => {
    expect(anchor("Pilih ukuran botol")).toBe("pilih-ukuran-botol");
    expect(anchor("Botol 30 ml & 50 ml?")).toBe("botol-30-ml-50-ml");
  });
});

describe("formatDate", () => {
  it("formats per language in UTC", () => {
    expect(formatDate("2026-11-23", "id")).toBe("23 November 2026");
    expect(formatDate("2026-11-23", "en")).toBe("November 23, 2026");
  });
});
