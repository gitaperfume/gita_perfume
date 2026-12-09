import Image from "next/image";
import { captionFromFile, photoKey, shippingPhotos } from "@/lib/media";
import { getDict } from "@/lib/dictionaries";
import type { Lang } from "@/lib/i18n";
import { site, waLink } from "@/lib/site";
import { container, eyebrow, lead, linkArrow, num, section, sectionHead } from "@/lib/styles";

/**
 * "From container to your door": shipping / logistics photos from /public/images/shipping,
 * shown as numbered steps in natural colour. Renders nothing when the folder is empty.
 */
export default function Shipping({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const s = t.shipping;
  // Descriptive alt text and captions per language live in lib/dictionaries.ts (keyed by file name);
  // new photos fall back to their file name.
  const caption = (src: string) => s.captions[photoKey(src)] ?? captionFromFile(src);
  const altFor = (src: string) => `${s.altText[photoKey(src)] ?? caption(src)}, ${site.address.city}`;
  const photos = shippingPhotos().slice(0, 4);
  if (photos.length === 0) return null;
  return (
    <section className={section} aria-labelledby="ship-h">
      <div className={container}>
        <div className={sectionHead}>
          <div>
            <p className={eyebrow}>{s.eyebrow}</p>
            <h2 id="ship-h">
              {s.h1}
              <em>{s.hem}</em>
            </h2>
          </div>
          <a href={waLink(t.wa.shipping)} className={linkArrow} target="_blank" rel="noopener">
            {s.ask}
          </a>
        </div>
        <p className={lead}>{s.lead}</p>
        {/* Four columns, gently staggered; two on tablets; a swipeable row on phones */}
        <ol className="mt-8 mb-0 grid list-none grid-cols-4 items-start gap-5 p-0 max-lg:grid-cols-2 max-sm:-mx-gutter max-sm:flex max-sm:scroll-px-gutter max-sm:snap-x max-sm:snap-mandatory max-sm:gap-3 max-sm:overflow-x-auto max-sm:px-gutter max-sm:pb-1.5 max-sm:[scrollbar-width:none] max-sm:[&::-webkit-scrollbar]:hidden">
          {photos.map((src, i) => (
            <li key={src} className="group even:mt-12 max-lg:even:mt-0 max-sm:flex-[0_0_72%] max-sm:snap-start">
              <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-tint">
                <Image
                  src={src}
                  alt={altFor(src)}
                  fill
                  sizes="(max-width: 640px) 72vw, (max-width: 1024px) 45vw, 280px"
                  className="object-cover transition-transform duration-600 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-104"
                />
              </div>
              <p className="mt-3 mb-0 flex items-baseline gap-2.5 font-serif text-[1.15rem] leading-[normal] font-semibold">
                <span className={num}>0{i + 1}</span> {caption(src)}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
