import type { Lang } from "@/lib/i18n";
import type { Category, Product } from "./data/types";

/** Minimum order for pre-order (PO) bottles. Ready stock has no minimum (1 pc). */
export const PO_MOQ = { id: "10.000 pcs", en: "10,000 pcs" } as const;

/**
 * What kind of bottle a product is, in the words people search for
 * ("Botol Spray Parfum", "Botol Roll-on Parfum" / "Perfume Spray Bottle").
 */
export function kindOf(p: Product, lang: Lang) {
  if (p.closure === "roll-on") return lang === "id" ? "Botol Roll-on Parfum" : "Roll-on Perfume Bottle";
  if (p.closure === "ask") return lang === "id" ? "Botol Parfum Kaca" : "Glass Perfume Bottle";
  return lang === "id" ? "Botol Spray Parfum" : "Perfume Spray Bottle";
}

/** Sizes written the way people search them: "30ml, 50ml, 100ml". */
export const sizesShort = (p: Product) => p.sizes.map((s) => s.replace(" ", "")).join(", ");

/**
 * Products have no page of their own (client's request, 2026-11-30): the catalog, category and size pages are
 * the pages Google indexes. A product's address is its card on its category page, e.g.
 * "/catalog/screw-spray-bottles#adg-doff" (language-neutral, use with href()).
 */
export const productCardPath = (p: Pick<Product, "slug" | "category">) => `/catalog/${p.category}#${p.slug}`;

/** Photo alt text, e.g. "ADG Doff, botol spray parfum kaca 30ml, 50ml, 100ml". */
export function productAlt(p: Product, lang: Lang) {
  const kind = kindOf(p, lang).toLowerCase();
  const withGlass =
    lang === "id" ? (kind.includes("kaca") ? kind : `${kind} kaca`) : kind.startsWith("glass") ? kind : `glass ${kind}`;
  return `${p.name}, ${withGlass} ${sizesShort(p)}`;
}

/**
 * Size pages (/catalog/30ml ...): the sizes people search for most ("botol parfum 30ml").
 * They share the /catalog/<slug> route with the categories. Only sizes with enough models to fill a page
 * (20 ml has 16; 10 ml has only 4, spread over mini sprays and roll-ons, so it has no page).
 */
export const sizePages = ["20", "30", "50", "100"].map((n) => ({ slug: `${n}ml`, size: `${n} ml`, n }));
export const getSizePage = (slug: string) => sizePages.find((s) => s.slug === slug);

/**
 * Words the catalog search matches on, per product slug, in both languages: name, catalog code,
 * sizes, then category, neck and finishes in Indonesian and in English, plus badge keywords.
 */
export function buildSearchIndex(
  en: Product[],
  id: Product[],
  categoriesEn: Category[],
  categoriesId: Category[],
): Record<string, string> {
  const idBySlug = new Map(id.map((p) => [p.slug, p]));
  const catName = (list: Category[], slug: string) => list.find((c) => c.slug === slug)?.name;
  return Object.fromEntries(
    en.map((p) => {
      const other = idBySlug.get(p.slug);
      const badge = p.badge === "Pre-order" ? "pre-order preorder po" : p.badge === "New" ? "new baru" : "";
      const words = [
        p.name,
        p.code,
        p.sizes.join(" "),
        catName(categoriesId, p.category),
        other?.neck,
        ...(other?.finishes ?? []),
        catName(categoriesEn, p.category),
        p.neck,
        ...p.finishes,
        badge,
      ];
      return [p.slug, words.filter(Boolean).join(" ")];
    }),
  );
}
