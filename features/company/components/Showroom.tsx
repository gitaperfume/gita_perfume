import Image from "next/image";
import Link from "next/link";
import { captionFromFile, photoKey, showroomPhotos } from "@/lib/media";
import { getDict } from "@/lib/dictionaries";
import { href, type Lang } from "@/lib/i18n";
import { hoursText, site, waLink } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { archTop, container, ctaRow, ctaRowBtn, eyebrow, lead, linkArrow, section, sectionHead } from "@/lib/styles";
import { cn } from "@/lib/utils";

/**
 * Showroom photos from /public/images/showroom.
 * "home": a split teaser (two overlapping photos + copy). "about": a captioned photo gallery.
 * Renders nothing when the folder is empty.
 */
export default function Showroom({ variant, lang }: { variant: "home" | "about"; lang: Lang }) {
  const t = getDict(lang);
  const s = t.showroom;
  const caption = (src: string) => s.captions[photoKey(src)] ?? captionFromFile(src);
  const altFor = (src: string) => s.alt(caption(src), site.name, site.address.city);
  const photos = showroomPhotos();
  if (photos.length === 0) return null;

  if (variant === "home") {
    const [main, inset] = photos;
    return (
      <section className={cn(section, "bg-tint")} aria-labelledby="showroom-h">
        <div
          className={cn(
            container,
            "grid grid-cols-[0.95fr_1.05fr] items-center gap-[clamp(32px,6vw,80px)] max-md:grid-cols-1",
          )}
        >
          {/* Main photo with an arched top, and a smaller second photo overlapping its corner */}
          <div
            className={cn(
              "relative w-full max-w-[480px] justify-self-center max-md:max-w-[400px]",
              inset && "pr-[18%] pb-[14%]",
            )}
          >
            <div className={cn(archTop, "photo-wash relative aspect-[4/5] overflow-hidden bg-cream")}>
              <Image
                src={main}
                alt={altFor(main)}
                fill
                sizes="(max-width: 860px) 70vw, 420px"
                className="photo-grade object-cover"
              />
            </div>
            {inset && (
              <div className="photo-wash absolute right-0 bottom-0 aspect-[3/4] w-[46%] overflow-hidden rounded-card border-6 border-tint bg-cream shadow-[0_18px_40px_-20px_#1f1b1666]">
                <Image
                  src={inset}
                  alt={altFor(inset)}
                  fill
                  sizes="(max-width: 860px) 40vw, 240px"
                  className="photo-grade object-cover"
                />
              </div>
            )}
          </div>
          <div>
            <p className={eyebrow}>{s.eyebrow}</p>
            <h2 id="showroom-h">
              {s.homeH1}
              <em>{s.homeHem}</em>
            </h2>
            <p className={lead}>{s.homeLead(site.address.city)}</p>
            <div className={ctaRow}>
              <Button asChild className={ctaRowBtn}>
                <Link href={`${href(lang, "/about")}#showroom`}>{s.tour}</Link>
              </Button>
              <Button asChild variant="ghost" className={ctaRowBtn}>
                <a href={waLink(t.wa.visit)} target="_blank" rel="noopener">
                  {s.book}
                </a>
              </Button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="showroom" className={cn(section, "scroll-mt-18 bg-tint")} aria-labelledby="showroom-h">
      <div className={container}>
        <div className={sectionHead}>
          <div>
            <p className={eyebrow}>{s.eyebrow}</p>
            <h2 id="showroom-h">{s.aboutH}</h2>
          </div>
          <a href={waLink(t.wa.visit)} className={linkArrow} target="_blank" rel="noopener">
            {s.book}
          </a>
        </div>
        <p className={lead}>{s.aboutLead(site.address.city, hoursText(lang))}</p>
        <div className="mt-7 grid grid-cols-2 gap-5 max-sm:gap-3">
          {photos.map((src) => (
            <figure key={src} className="m-0">
              <div className="photo-wash relative aspect-[4/5] overflow-hidden rounded-card bg-cream">
                <Image
                  src={src}
                  alt={altFor(src)}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1180px) 50vw, 560px"
                  className="photo-grade object-cover"
                />
              </div>
              <figcaption className="mt-2.5 font-serif text-[1.2rem] leading-[normal] font-semibold max-sm:text-[1.05rem]">
                {caption(src)}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
