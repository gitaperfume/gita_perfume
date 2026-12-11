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

  it("writes Monday to Sunday as every day", () => {
    const daily: OpeningHours = { from: "Mo", to: "Su", opens: "08:00", closes: "20:00" };
    expect(hoursLabel(daily, "id")).toBe("Setiap hari, 08.00–20.00 WIB");
    expect(hoursLabel(daily, "en")).toBe("Daily, 08:00–20:00 WIB");
    expect(openingHoursSpec(daily)).toBe("Mo-Su 08:00-20:00");
  });
});

describe("openingHoursSpec", () => {
  it("uses the schema.org format", () => {
    expect(openingHoursSpec(h)).toBe("Mo-Sa 08:00-17:00");
  });
});
