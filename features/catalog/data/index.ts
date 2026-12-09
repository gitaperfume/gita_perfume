import { cacheLife, cacheTag } from "next/cache";
import type { Lang } from "@/lib/i18n";
import { buildSearchIndex, productCardPath } from "../lib";
import { memoryCatalog } from "./memory";
import type { CatalogRepository } from "./repository";
import type { Category, Product } from "./types";

export type { Category, Closure, Product, Shape } from "./types";

// The one line to change when the catalog moves to a database (ADR 0003).
const repo: CatalogRepository = memoryCatalog;

// Cache tags, so a future admin can refresh exactly what changed with updateTag()/revalidateTag().
export const catalogTags = {
  categories: "catalog:categories",
  products: "catalog:products",
  product: (slug: string) => `product:${slug}`,
};

export async function getCategories(lang: Lang): Promise<Category[]> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.categories);
  return repo.listCategories(lang);
}

export async function getProducts(lang: Lang): Promise<Product[]> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.products);
  return repo.listProducts(lang);
}

export async function getCategory(slug: string, lang: Lang): Promise<Category | null> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.categories);
  return repo.findCategory(slug, lang);
}

export async function getProduct(slug: string, lang: Lang): Promise<Product | null> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.products, catalogTags.product(slug));
  return repo.findProduct(slug, lang);
}

/** When the catalog last changed ("YYYY-MM-DD"), for the sitemap. */
export async function getCatalogUpdated(): Promise<string> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.categories, catalogTags.products);
  return repo.lastUpdated();
}

export async function getProductsInCategory(category: string, lang: Lang): Promise<Product[]> {
  return (await getProducts(lang)).filter((p) => p.category === category);
}

export async function getProductsWithSize(size: string, lang: Lang): Promise<Product[]> {
  return (await getProducts(lang)).filter((p) => p.sizes.includes(size));
}

/**
 * Where an old /products/<slug> link should go: the product's card on its category page, or the catalog when
 * the product no longer exists. Language-neutral (use with href()).
 */
export async function findProductCardPath(slug: string): Promise<string> {
  const p = await getProduct(slug, "en");
  return p ? productCardPath(p) : "/catalog";
}

/** Language-neutral slugs, for generateStaticParams and the sitemap. */
export async function getCategorySlugs(): Promise<string[]> {
  return (await getCategories("en")).map((c) => c.slug);
}

/** Search words per product slug, built once for the whole catalog. */
export async function getSearchIndex(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("max");
  cacheTag(catalogTags.products, catalogTags.categories);
  const [en, id, catEn, catId] = await Promise.all([
    repo.listProducts("en"),
    repo.listProducts("id"),
    repo.listCategories("en"),
    repo.listCategories("id"),
  ]);
  return buildSearchIndex(en, id, catEn, catId);
}
