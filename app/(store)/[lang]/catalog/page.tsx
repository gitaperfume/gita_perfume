import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CatalogView from "@/features/catalog/components/CatalogView";
import { getDict } from "@/lib/dictionaries";
import { alternates, href, isLang } from "@/lib/i18n";
import { getProducts } from "@/features/catalog/data";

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
  const t = getDict(lang).catalog;
  return <CatalogView lang={lang} title={t.h1} intro={t.intro} items={await getProducts(lang)} />;
}
