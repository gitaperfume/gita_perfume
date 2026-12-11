import type { Lang } from "./i18n";

/** schema.org day codes. */
export type DayCode = "Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su";

/** Opening hours as one range of days with the same times (Jakarta time, WIB). */
export type OpeningHours = { from: DayCode; to: DayCode; opens: string; closes: string };

const DAY: Record<Lang, Record<DayCode, string>> = {
  id: { Mo: "Senin", Tu: "Selasa", We: "Rabu", Th: "Kamis", Fr: "Jumat", Sa: "Sabtu", Su: "Minggu" },
  en: { Mo: "Mon", Tu: "Tue", We: "Wed", Th: "Thu", Fr: "Fri", Sa: "Sat", Su: "Sun" },
};

const EVERY_DAY: Record<Lang, string> = { id: "Setiap hari", en: "Daily" };

/**
 * "Senin–Sabtu, 08.00–17.00 WIB" / "Mon–Sat, 08:00–17:00 WIB" (Indonesian writes times with a dot).
 * Monday to Sunday reads "Setiap hari" / "Daily".
 */
export function hoursLabel(h: OpeningHours, lang: Lang): string {
  const time = (t: string) => (lang === "id" ? t.replace(":", ".") : t);
  const days = h.from === "Mo" && h.to === "Su" ? EVERY_DAY[lang] : `${DAY[lang][h.from]}–${DAY[lang][h.to]}`;
  return `${days}, ${time(h.opens)}–${time(h.closes)} WIB`;
}

/** schema.org openingHours text: "Mo-Sa 08:00-17:00". */
export function openingHoursSpec(h: OpeningHours): string {
  return `${h.from}-${h.to} ${h.opens}-${h.closes}`;
}
