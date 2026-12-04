import { describe, expect, it } from "vitest";
import { captionFromFile, photoKey } from "./images";

describe("captionFromFile", () => {
  it("drops the number prefix and extension, capitalises lowercase names", () => {
    expect(captionFromFile("/images/facility/02-screen-printing.jpg")).toBe("Screen printing");
  });

  it("keeps the file's own capitals", () => {
    expect(captionFromFile("/images/clients/03-ZF-Parfume.png")).toBe("ZF Parfume");
  });
});

describe("photoKey", () => {
  it("drops folders, number prefix and extension", () => {
    expect(photoKey("/images/showroom/01-front-desk.jpg")).toBe("front-desk");
    expect(photoKey("/images/facility/3_rak-botol.webp")).toBe("rak-botol");
  });
});
