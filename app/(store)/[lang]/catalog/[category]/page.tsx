import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CatalogView from "@/features/catalog/components/CatalogView";
import RelatedGuides from "@/features/guides/components/RelatedGuides";
import { getGuidesForCatalogPage } from "@/features/guides/data";
import { getDict } from "@/lib/dictionaries";
import { isLang, locales, type Lang } from "@/lib/i18n";
import { categoryPhoto } from "@/lib/media";
import { pageMeta } from "@/lib/page-meta";
import { getCategory, getCategorySlugs, getProductsInCategory, getProductsWithSize } from "@/features/catalog/data";
import { getSizePage, sizePages } from "@/features/catalog/lib";

type Params = { params: Promise<{ lang: string; category: string }> };

// /catalog/<category> for the 7 closure categories, and /catalog/30ml, /50ml, /100ml for the size pages.
export async function generateStaticParams() {
  const slugs = [...(await getCategorySlugs()), ...sizePages.map((s) => s.slug)];
  return locales.flatMap((lang) => slugs.map((category) => ({ lang, category })));
}

/** Heading, intro and search description for a category or size page. */
async function pageFor(slug: string, lang: Lang) {
  const m = getDict(lang).meta;
  const size = getSizePage(slug);
  if (size) {
    const items = await getProductsWithSize(size.size, lang);
    return {
      title: m.sizeTitle(size.n),
      intro: `${m.sizeUse[size.n] ?? ""} ${m.sizeIntro(size.n, items.length)}`.trim(),
      description: m.sizeDesc(size.n, items.length),
      items,
    };
  }
  const c = await getCategory(slug, lang);
  if (!c) return null;
  return {
    title: c.title,
    intro: c.blurb,
    description: m.categoryDesc(c.blurb, c.slug === "pre-order-bottles"),
    items: await getProductsInCategory(c.slug, lang),
  };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang, category } = await params;
  if (!isLang(lang)) return {};
  const page = await pageFor(category, lang);
  if (!page) return {};
  // Category pages share their category photo; size pages fall back to the home photo.
  const photo = categoryPhoto(category);
  return pageMeta({
    lang,
    path: `/catalog/${category}`,
    title: page.title,
    description: page.description,
    image: photo ? { url: photo, alt: page.title } : undefined,
  });
}

export default async function CategoryPage({ params }: Params) {
  const { lang, category } = await params;
  if (!isLang(lang)) notFound();
  const page = await pageFor(category, lang);
  if (!page) notFound();
  return (
    <>
      <CatalogView lang={lang} title={page.title} intro={page.intro} items={page.items} active={category} />
      <RelatedGuides lang={lang} guides={await getGuidesForCatalogPage(`/catalog/${category}`)} />
    </>
  );
}
