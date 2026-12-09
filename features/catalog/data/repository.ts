import type { Lang } from "@/lib/i18n";
import type { Category, Product } from "./types";

/**
 * How the catalog is read. Today: memory.ts (data in seed.ts). Later: a database implementation
 * with the same methods, swapped in index.ts (ADR 0003).
 */
export interface CatalogRepository {
  listCategories(lang: Lang): Promise<Category[]>;
  listProducts(lang: Lang): Promise<Product[]>;
  findCategory(slug: string, lang: Lang): Promise<Category | null>;
  findProduct(slug: string, lang: Lang): Promise<Product | null>;
  /** When the catalog last changed, as "YYYY-MM-DD" (sitemap lastmod of the catalog, category and size pages). */
  lastUpdated(): Promise<string>;
}
