import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { categoryPhoto, heroPhoto } from "@/lib/media";
import BottleArt from "@/features/catalog/components/BottleArt";
import ClientLogos from "@/features/company/components/ClientLogos";
import GuideCard from "@/features/guides/components/GuideCard";
import ProductCard from "@/features/catalog/components/ProductCard";
import Showroom from "@/features/company/components/Showroom";
import Shipping from "@/features/company/components/Shipping";
import Warehouse from "@/features/company/components/Warehouse";
import { getDict } from "@/lib/dictionaries";
import { getGuidesByDate } from "@/features/guides/data";
import { alternates, href, isLang } from "@/lib/i18n";
import { getCategories, getProducts } from "@/features/catalog/data";
import { sizePages } from "@/features/catalog/lib";
import { site, waLink } from "@/lib/site";
import { Button } from "@/components/ui/button";
import CtaBand from "@/components/CtaBand";
import Stats from "@/components/Stats";
import {
  archTop,
  card,
  chip,
  chips,
  container,
  ctaRow,
  ctaRowBtn,
  eyebrow,
  guideGrid,
  lead,
  linkArrow,
  num,
  productGrid,
  section,
  sectionHead,
} from "@/lib/styles";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return { alternates: alternates(lang, "/") };
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const h = t.home;
  const categories = await getCategories(lang);
  const featured = (await getProducts(lang)).filter((p) => p.featured).slice(0, 8);
  const hero = heroPhoto();
  return (
    <>
      <section className="bg-[radial-gradient(ellipse_at_80%_30%,#efe1c9_0%,transparent_60%)] pt-[clamp(40px,7vw,96px)] pb-[clamp(40px,6vw,80px)]">
        <div className={cn(container, "grid grid-cols-[1.1fr_0.9fr] items-center gap-12 max-md:grid-cols-1")}>
          <div>
            <p className={eyebrow}>{h.eyebrow}</p>
            <h1>
              {h.h1a}
              <em>{h.h1em}</em>
            </h1>
            <p className={lead}>{h.lead(site.name)}</p>
            <div className={ctaRow}>
              <Button asChild className={ctaRowBtn}>
                <Link href={href(lang, "/catalog")}>{h.browse}</Link>
              </Button>
              <Button asChild variant="ghost" className={ctaRowBtn}>
                <a href={waLink(t.wa.quote)} target="_blank" rel="noopener">
                  {t.common.getQuoteWa}
                </a>
              </Button>
            </div>
            <Stats stats={h.stats} />
          </div>
          {hero ? (
            <div
              className={cn(
                archTop,
                "relative aspect-[4/5] w-full max-w-[520px] justify-self-center overflow-hidden bg-tint max-md:order-first max-md:max-w-[360px]",
              )}
            >
              {/* The LCP element: fetched early and with high priority. sizes follows the frame: at most
                  360px wide up to 860px, at most 480px in the desktop grid column. No "vw" on purpose: next/image
                  then keeps the small widths (384w) in srcset. */}
              <Image
                src={hero}
                alt={h.heroAlt(site.name)}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 860px) 360px, 480px"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              className="relative aspect-square w-full max-w-[480px] justify-self-center before:absolute before:inset-x-[6%] before:inset-y-[8%] before:rounded-full before:bg-[linear-gradient(160deg,#fff8ec,#ead9bd)] before:content-[''] max-md:order-first max-md:max-w-[360px]"
              aria-hidden="true"
            >
              <div className="absolute bottom-[14%] left-[14%] w-[30%]">
                <BottleArt shape="tall" glass="#dde3e6" cap="#1f1b16" />
              </div>
              <div className="absolute bottom-[8%] left-[36%] z-2 w-[38%]">
                <BottleArt shape="square" glass="#e9dfd0" cap="#b08a4a" />
              </div>
              <div className="absolute right-[6%] bottom-[12%] w-[30%]">
                <BottleArt shape="round" glass="#f2d9d0" cap="#b08a4a" />
              </div>
            </div>
          )}
        </div>
      </section>

      <ClientLogos lang={lang} />

      <section className={section} aria-labelledby="cat-h">
        <div className={container}>
          <div className={sectionHead}>
            <div>
              <p className={eyebrow}>{h.catEyebrow}</p>
              <h2 id="cat-h">{h.catH}</h2>
            </div>
            <Link href={href(lang, "/catalog")} className={linkArrow}>
              {h.viewCatalog}
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-3">
            {categories.map((c) => {
              const photo = categoryPhoto(c.slug);
              return (
                <Link
                  key={c.slug}
                  href={href(lang, `/catalog/${c.slug}`)}
                  className={cn(
                    card,
                    "grid grid-cols-[96px_1fr] grid-rows-[auto_1fr] items-start gap-x-[18px] p-6 no-underline transition-[border-color,transform] duration-200 ease-[ease] hover:-translate-y-0.5 hover:border-gold-soft max-sm:grid-cols-[72px_1fr] max-sm:p-4",
                  )}
                >
                  {photo ? (
                    <span className="product-shot relative row-span-2 h-[120px] w-24 overflow-hidden rounded-[10px] isolate max-sm:h-[90px] max-sm:w-[72px]">
                      <Image src={photo} alt={c.title} fill sizes="96px" />
                    </span>
                  ) : (
                    <BottleArt
                      shape={c.shape}
                      title={c.name}
                      glass={c.shape === "box" ? "#2d2a26" : "#e9dfd0"}
                      cap="#b08a4a"
                      className="row-span-2 h-[120px] w-24 max-sm:h-[90px] max-sm:w-[72px]"
                    />
                  )}
                  <h3 className="mt-[0.2em] mb-[0.3em] text-[1.3rem]">{c.name}</h3>
                  <p className="m-0 text-[0.9rem] text-ink-muted">{c.blurb}</p>
                </Link>
              );
            })}
          </div>
          <nav aria-label={h.sizesAria} className={cn(chips, "mt-6 items-center")}>
            <span className="flex-none text-[0.86rem] text-ink-muted">{h.sizesAria}:</span>
            {sizePages.map((s) => (
              <Link
                key={s.slug}
                href={href(lang, `/catalog/${s.slug}`)}
                className={cn(chip, "px-3.5 py-1.5 text-[0.86rem]")}
              >
                {h.sizeLink(s.n)}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className={cn(section, "bg-tint")} aria-labelledby="why-h">
        <div className={container}>
          <p className={eyebrow}>{h.whyEyebrow(site.shortName)}</p>
          <h2 id="why-h">{h.whyH}</h2>
          <ul className="mt-8 mb-0 grid list-none grid-cols-4 gap-7 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-5">
            {h.usps.map((u, i) => (
              <li key={u.t} className="border-t border-[#c9b99d] pt-[18px]">
                <span className={num}>0{i + 1}</span>
                <h3 className="mt-[0.4em]">{u.t}</h3>
                <p className="text-ink-muted">{u.d}</p>
              </li>
            ))}
          </ul>
          <Warehouse variant="strip" lang={lang} />
        </div>
      </section>

      <section className={section} aria-labelledby="feat-h">
        <div className={container}>
          <div className={sectionHead}>
            <div>
              <p className={eyebrow}>{h.featEyebrow}</p>
              <h2 id="feat-h">{h.featH}</h2>
            </div>
            <Link href={href(lang, "/catalog")} className={linkArrow}>
              {h.allProducts}
            </Link>
          </div>
          <div className={productGrid}>
            {featured.map((p) => (
              <ProductCard key={p.slug} p={p} lang={lang} />
            ))}
          </div>
        </div>
      </section>

      <Showroom variant="home" lang={lang} />

      <section className={cn(section, "bg-dark text-[#f1e8da]")} aria-labelledby="how-h">
        <div className={container}>
          <p className={cn(eyebrow, "text-gold-light")}>{h.howEyebrow}</p>
          <h2 id="how-h">{h.howH}</h2>
          <ol className="mt-10 mb-0 grid list-none grid-cols-4 gap-7 p-0 max-lg:grid-cols-2 max-sm:grid-cols-1 max-sm:gap-5">
            {h.steps.map((s, i) => (
              <li key={s.t}>
                <span className="mb-3.5 grid size-11 place-items-center rounded-full border border-gold-light font-serif text-[1.2rem] leading-[normal] font-semibold text-gold-light">
                  {i + 1}
                </span>
                <h3>{s.t}</h3>
                <p className="m-0 text-[#cfc4b3]">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Shipping lang={lang} />

      <section className={cn(section, "bg-tint")} aria-labelledby="guides-h">
        <div className={container}>
          <div className={sectionHead}>
            <div>
              <p className={eyebrow}>{t.guides.homeEyebrow}</p>
              <h2 id="guides-h">{t.guides.homeH}</h2>
            </div>
            <Link href={href(lang, "/panduan")} className={linkArrow}>
              {t.guides.allGuides}
            </Link>
          </div>
          <div className={guideGrid}>
            {(await getGuidesByDate()).slice(0, 3).map((g) => (
              <GuideCard key={g.slug} g={g} lang={lang} headingLevel={3} />
            ))}
          </div>
        </div>
      </section>

      <CtaBand title={h.ctaH} text={h.ctaP}>
        <Button asChild variant="light" className={ctaRowBtn}>
          <a href={waLink(t.wa.default)} target="_blank" rel="noopener">
            {h.ctaWa}
          </a>
        </Button>
        <Button asChild variant="outlineLight" className={ctaRowBtn}>
          <Link href={href(lang, "/contact")}>{h.ctaForm}</Link>
        </Button>
      </CtaBand>
    </>
  );
}
