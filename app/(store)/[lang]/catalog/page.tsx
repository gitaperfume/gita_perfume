import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CatalogView from "@/features/catalog/components/CatalogView";
import RelatedGuides from "@/features/guides/components/RelatedGuides";
import { getDict } from "@/lib/dictionaries";
import { alternates, href, isLang } from "@/lib/i18n";
import { getProducts } from "@/features/catalog/data";
import { getGuidesByDate } from "@/features/guides/data";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang).meta;
  return {
    title: t.catalogTitle,
    description: t.catalogDesc,
    alternates: alternates(lang, "/catalog"),
    openGraph: { url: href(lang, "/catalog"), title: t.catalogTitle, description: t.catalogDesc },
  };
}

export default async function CatalogPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const d = getDict(lang);
  return (
    <>
      <CatalogView lang={lang} title={d.catalog.h1} intro={d.catalog.intro} items={await getProducts(lang)} />
      <RelatedGuides lang={lang} guides={await getGuidesByDate()} title={d.guides.homeH} />
    </>
  );
}
