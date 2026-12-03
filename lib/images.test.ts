import { describe, expect, it } from "vitest";
import { captionFromFile } from "./images";

describe("captionFromFile", () => {
  it("drops the number prefix and extension, capitalises lowercase names", () => {
    expect(captionFromFile("/images/facility/02-screen-printing.jpg")).toBe("Screen printing");
  });

  it("keeps the file's own capitals", () => {
    expect(captionFromFile("/images/clients/03-ZF-Parfume.png")).toBe("ZF Parfume");
  });
});
