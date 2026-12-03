import { describe, expect, it } from "vitest";
import { hoursLabel, openingHoursSpec, type OpeningHours } from "./hours";

const h: OpeningHours = { from: "Mo", to: "Sa", opens: "08:00", closes: "17:00" };

describe("hoursLabel", () => {
  it("writes Indonesian days and dotted times", () => {
    expect(hoursLabel(h, "id")).toBe("Senin–Sabtu, 08.00–17.00 WIB");
  });

  it("writes English days and colon times", () => {
    expect(hoursLabel(h, "en")).toBe("Mon–Sat, 08:00–17:00 WIB");
  });
});

describe("openingHoursSpec", () => {
  it("uses the schema.org format", () => {
    expect(openingHoursSpec(h)).toBe("Mo-Sa 08:00-17:00");
  });
});
