import type { Lang } from "@/lib/i18n";
import type { CatalogRepository } from "./repository";
import { catalogUpdated, categoriesEn, categoriesId, productsEn, productsId } from "./seed";

const categories = { en: categoriesEn, id: categoriesId } satisfies Record<Lang, unknown>;
const products = { en: productsEn, id: productsId } satisfies Record<Lang, unknown>;

/** Read-only catalog from seed.ts. Changing data means editing seed.ts and deploying. */
export const memoryCatalog: CatalogRepository = {
  async listCategories(lang) {
    return categories[lang];
  },
  async listProducts(lang) {
    return products[lang];
  },
  async findCategory(slug, lang) {
    return categories[lang].find((c) => c.slug === slug) ?? null;
  },
  async findProduct(slug, lang) {
    return products[lang].find((p) => p.slug === slug) ?? null;
  },
  async lastUpdated() {
    return catalogUpdated;
  },
};
