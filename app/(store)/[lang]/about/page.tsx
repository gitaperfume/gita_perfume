import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { aboutPhoto } from "@/lib/media";
import BottleArt from "@/features/catalog/components/BottleArt";
import Breadcrumbs from "@/components/Breadcrumbs";
import Showroom from "@/features/company/components/Showroom";
import Warehouse from "@/features/company/components/Warehouse";
import { getDict } from "@/lib/dictionaries";
import { href, isLang } from "@/lib/i18n";
import { pageMeta } from "@/lib/page-meta";
import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import CtaBand from "@/components/CtaBand";
import Stats from "@/components/Stats";
import { archTop, container, ctaRowBtn, eyebrow, lead, num, pageHero, section } from "@/lib/styles";
import { cn } from "@/lib/utils";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang).meta;
  const photo = aboutPhoto();
  return pageMeta({
    lang,
    path: "/about",
    title: t.aboutTitle,
    description: t.aboutDesc(site.name, site.founded),
    image: photo ? { url: photo, alt: getDict(lang).about.photoAlt(site.name) } : undefined,
  });
}

export default async function AboutPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const a = t.about;
  const story = aboutPhoto();
  return (
    <>
      <section className={pageHero}>
        <div
          className={cn(
            container,
            "grid grid-cols-[1.2fr_1fr] items-center gap-[clamp(32px,6vw,80px)] pb-[clamp(16px,3vw,32px)] max-md:grid-cols-1",
          )}
        >
          <div>
            <Breadcrumbs lang={lang} items={[{ href: href(lang, "/about"), label: t.common.about }]} />
            <h1>{a.h1(site.name)}</h1>
            <p className={lead}>{a.lead}</p>
            <Stats stats={t.home.stats} />
          </div>
          <div
            className={cn(
              archTop,
              "relative aspect-[4/5] w-full max-w-[420px] justify-self-end overflow-hidden bg-tint max-md:max-w-[360px] max-md:justify-self-center",
            )}
          >
            {/* The LCP element. sizes follows the frame: at most 360px wide up to 860px, 420px above
                (no "vw", so next/image keeps the small widths in srcset). */}
            <Image
              src="/images/about-header.jpg"
              alt={a.headerAlt(site.name)}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 860px) 360px, 420px"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section className={section}>
        <div className={cn(container, "grid grid-cols-[1.1fr_0.9fr] items-center gap-14 max-md:grid-cols-1")}>
          <div>
            <p className={eyebrow}>{a.storyEyebrow}</p>
            <h2>{a.storyH}</h2>
            <p>{a.story1(site.name, site.founded)}</p>
            <p>{a.story2(site.googleMaps.name)}</p>
          </div>
          {story ? (
            <div className="relative isolate aspect-[4/5] overflow-hidden rounded-card bg-tint">
              <Image
                src={story}
                alt={a.photoAlt(site.name)}
                fill
                sizes="(max-width: 860px) 100vw, 480px"
                className="object-cover"
              />
            </div>
          ) : (
            <div
              className="flex justify-center gap-3 bg-[radial-gradient(circle,#efe1c9,transparent_70%)] p-6"
              aria-hidden="true"
            >
              <BottleArt shape="flask" glass="#e7e0c9" cap="#6b4f2a" className="w-[45%] max-w-[200px]" />
              <BottleArt shape="rollon" glass="#e8d6b8" cap="#b08a4a" className="w-[45%] max-w-[200px]" />
            </div>
          )}
        </div>
      </section>

      <section className={cn(section, "bg-tint")} aria-labelledby="val-h">
        <div className={container}>
          <p className={eyebrow}>{a.valuesEyebrow}</p>
          <h2 id="val-h">{a.valuesH}</h2>
          <ul className="mt-8 mb-0 grid list-none grid-cols-3 gap-7 p-0 max-md:grid-cols-1 max-sm:gap-5">
            {a.values.map((v, i) => (
              <li key={v.t} className="border-t border-[#c9b99d] pt-[18px]">
                <span className={num}>0{i + 1}</span>
                <h3 className="mt-[0.4em]">{v.t}</h3>
                <p className="text-ink-muted">{v.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={section} aria-labelledby="tl-h">
        <div className={container}>
          <p className={eyebrow}>{a.tlEyebrow}</p>
          <h2 id="tl-h">{a.tlH}</h2>
          <ol className="mt-8 mb-0 grid list-none grid-cols-4 gap-6 p-0 max-md:grid-cols-2">
            {a.timeline.map((m) => (
              <li key={m.y} className="border-t-2 border-gold-soft pt-3.5">
                <span className="font-serif text-[2rem] leading-[normal] font-semibold text-gold">{m.y}</span>
                <p>{m.t}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Showroom variant="about" lang={lang} />

      <Warehouse variant="about" lang={lang} />

      <CtaBand title={a.ctaH} text={a.ctaP}>
        <Button asChild variant="light" className={ctaRowBtn}>
          <Link href={href(lang, "/contact")}>{a.ctaBtn}</Link>
        </Button>
      </CtaBand>
    </>
  );
}
