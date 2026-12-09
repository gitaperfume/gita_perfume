import Image from "next/image";
import { captionFromFile, facilityPhotos, photoKey } from "@/lib/media";
import { getDict } from "@/lib/dictionaries";
import type { Lang } from "@/lib/i18n";
import { site, waLink } from "@/lib/site";
import { container, eyebrow, lead, linkArrow, section, sectionHead } from "@/lib/styles";
import { cn } from "@/lib/utils";

/**
 * Warehouse / ready-stock photos from /public/images/facility, shown in natural colour
 * (the files are colour-corrected; no cream wash). Renders nothing when the folder is empty.
 * "band":  full-width photo strip with a short heading (own section, home page).
 * "strip": just a row of photos, to drop inside another section (e.g. Why Gita).
 * "about": captioned gallery on the About page.
 * tone="bronze" gives a warm monochrome look instead of natural colour.
 */
export default function Warehouse({
  variant,
  lang,
  tone = "natural",
}: {
  variant: "band" | "strip" | "about";
  lang: Lang;
  tone?: "natural" | "bronze";
}) {
  const t = getDict(lang);
  const w = t.warehouse;
  const askStock = t.wa.stock;
  // Descriptive alt text and captions per language live in lib/dictionaries.ts (keyed by file name);
  // new photos fall back to their file name.
  const caption = (src: string) => w.captions[photoKey(src)] ?? captionFromFile(src);
  const altFor = (src: string) => w.alt(w.altText[photoKey(src)] ?? caption(src), site.name, site.address.city);
  const photos = facilityPhotos();
  if (photos.length === 0) return null;
  const img = cn("object-cover", tone === "bronze" && "photo-bronze");
  const frame = "relative overflow-hidden rounded-card bg-tint";

  if (variant === "strip") {
    return (
      <div className="mt-10 grid grid-cols-3 gap-4 max-sm:grid-cols-2 max-sm:gap-2.5">
        {photos.slice(0, 3).map((src) => (
          <div key={src} className={cn(frame, "aspect-[3/2] max-sm:first:col-span-full")}>
            <Image src={src} alt={altFor(src)} fill sizes="(max-width: 640px) 50vw, 380px" className={img} />
          </div>
        ))}
      </div>
    );
  }

  if (variant === "band") {
    return (
      <section className="pt-[clamp(56px,8vw,96px)]" aria-labelledby="stock-h">
        <div
          className={cn(
            container,
            "mb-7 flex items-end justify-between gap-6 max-sm:flex-col max-sm:items-start max-sm:gap-2",
          )}
        >
          <div>
            <p className={eyebrow}>{w.readyEyebrow}</p>
            <h2 id="stock-h" className="mb-0">
              {w.bandH(site.address.city)}
            </h2>
          </div>
          <a href={waLink(askStock)} className={linkArrow} target="_blank" rel="noopener">
            {w.check}
          </a>
        </div>
        <div className="grid h-[clamp(260px,32vw,440px)] grid-cols-[1.2fr_1fr_1fr] gap-1.5 max-sm:h-auto max-sm:grid-cols-2">
          {photos.slice(0, 3).map((src) => (
            <div
              key={src}
              className="relative h-full overflow-hidden bg-tint max-sm:aspect-square max-sm:h-auto max-sm:first:col-span-full max-sm:first:aspect-[16/10]"
            >
              <Image src={src} alt={altFor(src)} fill sizes="(max-width: 640px) 100vw, 34vw" className={img} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section id="warehouse" className={cn(section, "scroll-mt-18")} aria-labelledby="stock-h">
      <div className={container}>
        <div className={sectionHead}>
          <div>
            <p className={eyebrow}>{w.eyebrow}</p>
            <h2 id="stock-h">{w.aboutH(site.address.city)}</h2>
          </div>
          <a href={waLink(askStock)} className={linkArrow} target="_blank" rel="noopener">
            {w.check}
          </a>
        </div>
        <p className={lead}>{w.aboutLead}</p>
        <div className="mt-7 grid grid-cols-3 gap-5 max-sm:grid-cols-2 max-sm:gap-3">
          {photos.map((src) => (
            <figure key={src} className="group m-0 max-sm:first:col-span-full">
              <div className={cn(frame, "aspect-[4/5] max-sm:group-first:aspect-[4/3]")}>
                <Image
                  src={src}
                  alt={altFor(src)}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1180px) 33vw, 380px"
                  className={img}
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
