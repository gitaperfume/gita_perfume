import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/Breadcrumbs";
import GuideCard from "@/features/guides/components/GuideCard";
import JsonLd from "@/components/JsonLd";
import RichText from "@/features/guides/components/RichText";
import { getDict } from "@/lib/dictionaries";
import { getGuide, getGuides } from "@/features/guides/data";
import { anchor, formatDate, plain, readingMinutes } from "@/features/guides/lib";
import { alternates, href, isLang, locales, type Lang } from "@/lib/i18n";
import { logoFile } from "@/lib/media";
import { getCategory } from "@/features/catalog/data";
import { getSizePage } from "@/features/catalog/lib";
import { businessId, site, waLink } from "@/lib/site";
import Faq from "@/components/Faq";
import NoteBox from "@/components/NoteBox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  card,
  chip,
  chips,
  container,
  eyebrow,
  guideGrid,
  guideMeta,
  lead,
  linkArrow,
  narrowContainer,
  pageHero,
  section,
  sectionHead,
  smallCaps,
} from "@/lib/styles";
import { cn } from "@/lib/utils";

// Section headings inside an article (smaller than page h2s; clear of the sticky header when linked).
const articleH2 = "scroll-mt-24 text-[clamp(1.6rem,3vw,2.1rem)]";
const tocLink = "no-underline hover:text-gold hover:underline";

type Params = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  const guides = await getGuides();
  return locales.flatMap((lang) => guides.map((g) => ({ lang, slug: g.slug })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const g = await getGuide(slug);
  if (!g) return {};
  const t = g[lang];
  return {
    title: t.seoTitle,
    description: t.description,
    alternates: alternates(lang, `/panduan/${g.slug}`),
    openGraph: {
      type: "article",
      url: href(lang, `/panduan/${g.slug}`),
      title: t.seoTitle,
      description: t.description,
      images: [{ url: g.cover, alt: t.coverAlt }],
      publishedTime: g.published,
      modifiedTime: g.updated,
    },
  };
}

/** Label for a catalog link: category name, or "30 ml perfume bottles" for size pages. */
async function catalogLabel(path: string, lang: Lang) {
  const slug = path.replace(/^\/catalog\/?/, "");
  const size = getSizePage(slug);
  if (size) return getDict(lang).home.sizeLink(size.n);
  return (await getCategory(slug, lang))?.name ?? getDict(lang).common.catalog;
}

export default async function GuidePage({ params }: Params) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const g = await getGuide(slug);
  if (!g) notFound();
  const d = getDict(lang);
  const ui = d.guides;
  const t = g[lang];
  const url = `${site.url}${href(lang, `/panduan/${g.slug}`)}`;
  const more = (await getGuides()).filter((x) => x.slug !== g.slug).slice(0, 3);
  const logo = logoFile();
  const catalogLinks = await Promise.all(
    g.catalog.map(async (path) => ({ path, label: await catalogLabel(path, lang) })),
  );
  return (
    <>
      <article>
        <header className={pageHero}>
          <div className={narrowContainer}>
            <Breadcrumbs
              lang={lang}
              items={[
                { href: href(lang, "/panduan"), label: d.common.guides },
                { href: href(lang, `/panduan/${g.slug}`), label: t.title },
              ]}
            />
            <p className={eyebrow}>{ui.eyebrow}</p>
            <h1 className="text-[clamp(2.1rem,4.6vw,3.4rem)]">{t.title}</h1>
            <p className={cn(guideMeta, "-mt-1 mb-[18px]")}>
              {ui.updated} <time dateTime={g.updated}>{formatDate(g.updated, lang)}</time> ·{" "}
              {ui.minRead(readingMinutes(t))}
            </p>
            <p className={lead}>{t.intro}</p>
          </div>
        </header>

        <div className={cn(narrowContainer, "pb-[clamp(56px,8vw,96px)]")}>
          <figure className="mt-2 mb-8">
            <span className="relative isolate block aspect-[3/2] overflow-hidden rounded-card bg-tint">
              <Image
                src={g.cover}
                alt={t.coverAlt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 820px) calc(100vw - 32px), 756px"
                style={{ objectPosition: g.coverPos }}
                className="object-cover"
              />
            </span>
            {t.coverCaption && (
              <figcaption className="mt-2.5 text-[0.9rem] text-ink-muted">{t.coverCaption}</figcaption>
            )}
          </figure>

          <nav className={cn(card, "mb-10 px-6 py-5 max-sm:px-[18px] max-sm:py-4")} aria-labelledby="toc-h">
            <p id="toc-h" className={cn(smallCaps, "mt-0 mb-2.5 text-gold")}>
              {ui.toc}
            </p>
            <ol className="m-0 grid list-decimal gap-1 pl-[1.3em]">
              {t.sections.map((s) => (
                <li key={s.h}>
                  <a href={`#${anchor(s.h)}`} className={tocLink}>
                    {s.h}
                  </a>
                </li>
              ))}
              {t.faq.length > 0 && (
                <li>
                  <a href="#faq" className={tocLink}>
                    {ui.faqH}
                  </a>
                </li>
              )}
            </ol>
          </nav>

          {t.sections.map((s) => {
            const List = s.ordered ? "ol" : "ul";
            return (
              <section key={s.h} className="mb-9 scroll-mt-24" aria-labelledby={anchor(s.h)}>
                <h2 id={anchor(s.h)} className={articleH2}>
                  {s.h}
                </h2>
                {s.p?.map((x) => (
                  <p key={x} className="max-w-[68ch]">
                    <RichText text={x} lang={lang} />
                  </p>
                ))}
                {s.list && (
                  <List
                    className={cn(
                      "mt-0 mb-[1em] grid max-w-[68ch] gap-2.5 pl-[1.3em] marker:text-gold",
                      s.ordered ? "list-decimal" : "list-disc",
                    )}
                  >
                    {s.list.map((x) => (
                      <li key={x}>
                        <RichText text={x} lang={lang} />
                      </li>
                    ))}
                  </List>
                )}
                {s.table && (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        {s.table[0].map((c, i) => (
                          <TableHead key={i} scope="col">
                            {c}
                          </TableHead>
                        ))}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {s.table.slice(1).map((row) => (
                        <TableRow key={row[0]}>
                          {row.map((c, i) =>
                            i === 0 ? (
                              <TableHead key={i} scope="row">
                                {c}
                              </TableHead>
                            ) : (
                              <TableCell key={i}>{c}</TableCell>
                            ),
                          )}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
                {s.after?.map((x) => (
                  <p key={x} className="max-w-[68ch]">
                    <RichText text={x} lang={lang} />
                  </p>
                ))}
              </section>
            );
          })}

          {catalogLinks.length > 0 && (
            <nav className="mt-2 mb-10" aria-labelledby="gp-h">
              <h2 id="gp-h" className={articleH2}>
                {ui.products}
              </h2>
              <div className={cn(chips, "flex-wrap overflow-visible")}>
                {catalogLinks.map(({ path, label }) => (
                  <Link key={path} href={href(lang, path)} className={chip}>
                    {label}
                  </Link>
                ))}
              </div>
            </nav>
          )}

          {t.faq.length > 0 && (
            <section className="mb-2" aria-labelledby="faq">
              <h2 id="faq" className={articleH2}>
                {ui.faqH}
              </h2>
              <Faq items={t.faq.map((f) => ({ q: f.q, a: <RichText text={f.a} lang={lang} /> }))} className="mt-2" />
            </section>
          )}

          <NoteBox title={ui.askH} text={ui.askP} className="mt-10">
            <a href={waLink(ui.wa)} target="_blank" rel="noopener">
              {ui.askBtn}
            </a>
          </NoteBox>
        </div>
      </article>

      {more.length > 0 && (
        <section className={cn(section, "bg-tint")} aria-labelledby="more-h">
          <div className={container}>
            <div className={sectionHead}>
              <h2 id="more-h">{ui.moreH}</h2>
              <Link href={href(lang, "/panduan")} className={linkArrow}>
                {ui.allGuides}
              </Link>
            </div>
            <div className={guideGrid}>
              {more.map((x) => (
                <GuideCard key={x.slug} g={x} lang={lang} headingLevel={3} />
              ))}
            </div>
          </div>
        </section>
      )}

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: t.title,
          description: t.description,
          image: [`${site.url}${g.cover}`],
          datePublished: g.published,
          dateModified: g.updated,
          inLanguage: lang,
          mainEntityOfPage: { "@type": "WebPage", "@id": url },
          url,
          author: { "@type": "Organization", "@id": businessId, name: site.name, url: `${site.url}/${lang}` },
          publisher: {
            "@type": "Organization",
            "@id": businessId,
            name: site.name,
            ...(logo ? { logo: { "@type": "ImageObject", url: `${site.url}${logo}` } } : {}),
          },
        }}
      />
      {t.faq.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            inLanguage: lang,
            mainEntity: t.faq.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: plain(f.a) },
            })),
          }}
        />
      )}
    </>
  );
}
