import Link from "next/link";
import CatalogSearch from "@/features/catalog/components/CatalogSearch";
import DrivePhotos from "@/features/catalog/components/DrivePhotos";
import ProductCard from "@/features/catalog/components/ProductCard";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import { getDict } from "@/lib/dictionaries";
import { href, type Lang } from "@/lib/i18n";
import { getCategories, getSearchIndex, type Product } from "@/features/catalog/data";
import { productCardPath, sizePages } from "@/features/catalog/lib";
import { site } from "@/lib/site";

type Props = { lang: Lang; title: string; intro: string; items: Product[]; active?: string };

export default async function CatalogView({ lang, title, intro, items, active }: Props) {
  const d = getDict(lang);
  const t = d.catalog;
  const [categories, searchIndex] = await Promise.all([getCategories(lang), getSearchIndex()]);
  const crumbs = [{ href: href(lang, "/catalog"), label: d.common.catalog }];
  if (active) crumbs.push({ href: href(lang, `/catalog/${active}`), label: title });
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Breadcrumbs lang={lang} items={crumbs} />
          <h1>{title}</h1>
          <p className="lead">{intro}</p>
        </div>
      </section>
      <section className="section section-tight">
        <div className="container">
          <CatalogSearch
            label={t.searchLabel}
            placeholder={t.searchPh}
            countLabel={t.countTpl}
            noResults={t.noResults}
          />
          <nav aria-label={t.catsAria} className="chips">
            <Link
              href={href(lang, "/catalog")}
              className={!active ? "chip active" : "chip"}
              aria-current={!active ? "page" : undefined}
            >
              {t.all}
            </Link>
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={href(lang, `/catalog/${c.slug}`)}
                className={active === c.slug ? "chip active" : "chip"}
                aria-current={active === c.slug ? "page" : undefined}
              >
                {c.name}
              </Link>
            ))}
          </nav>
          <nav aria-label={t.sizesAria} className="chips chips-sizes">
            <span className="chips-label">{t.sizesAria}:</span>
            {sizePages.map((s) => (
              <Link
                key={s.slug}
                href={href(lang, `/catalog/${s.slug}`)}
                className={active === s.slug ? "chip active" : "chip"}
                aria-current={active === s.slug ? "page" : undefined}
              >
                {s.size}
              </Link>
            ))}
          </nav>
          <DrivePhotos lang={lang} page={active} />
          <p className="muted small result-count">{t.count(items.length)}</p>
          <h2 className="sr-only">{t.listH}</h2>
          <div className="product-grid">
            {items.map((p) => (
              <ProductCard key={p.slug} p={p} lang={lang} search={searchIndex[p.slug]} />
            ))}
          </div>
          <aside className="note-box">
            <h2>{t.noteH}</h2>
            <p>{t.noteP}</p>
            <Link href={href(lang, "/contact")} className="btn btn-sm">
              {t.noteBtn}
            </Link>
          </aside>
        </div>
      </section>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: title,
          itemListElement: items.map((p, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${site.url}${href(lang, productCardPath(p))}`,
            name: p.name,
          })),
        }}
      />
    </>
  );
}
