import type { Lang } from "@/lib/i18n";
import type { GuideText } from "./data/types";

/** Plain text (markup removed), for JSON-LD and reading time. */
export const plain = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");

/** Estimated reading time in minutes (200 words per minute). */
export function readingMinutes(t: GuideText) {
  const text = [
    t.intro,
    ...t.sections.flatMap((s) => [
      s.h,
      ...(s.p ?? []),
      ...(s.list ?? []),
      ...(s.after ?? []),
      ...(s.table ?? []).flat(),
    ]),
    ...t.faq.flatMap((f) => [f.q, f.a]),
  ].join(" ");
  return Math.max(2, Math.round(plain(text).split(/\s+/).length / 200));
}

/** "2026-11-23" -> "23 November 2026" / "November 23, 2026". */
export function formatDate(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === "id" ? "id-ID" : "en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(`${iso}T00:00:00Z`),
  );
}

/** Anchor id for a section heading: "Pilih ukuran botol" -> "pilih-ukuran-botol". */
export const anchor = (h: string) =>
  h
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
