import Image from "next/image";
import { captionFromFile, clientLogos } from "@/lib/media";
import { getDict } from "@/lib/dictionaries";
import type { Lang } from "@/lib/i18n";
import { container, smallCaps } from "@/lib/styles";
import { cn } from "@/lib/utils";

// Shown until real logos are dropped into /public/images/clients. Fictional names, mockup only.
const SAMPLE = [
  { name: "Maison Lumière", style: "font-serif-italic text-[1.5rem] leading-[normal] font-medium italic" },
  { name: "OUDH & CO", style: "font-sans text-[0.95rem] leading-[normal] font-semibold tracking-[0.22em]" },
  { name: "Senja Parfum", style: "font-serif text-[1.45rem] leading-[normal] font-semibold" },
  { name: "NOIR ATELIER", style: "font-sans text-[0.9rem] leading-[normal] font-medium tracking-[0.38em]" },
  { name: "Kirana", style: "font-serif-italic text-[1.7rem] leading-[normal] font-semibold tracking-[-0.02em] italic" },
  { name: "Aroma Nusa", style: "font-sans text-[1.1rem] leading-[normal] font-medium tracking-[0.04em]" },
];

// A third of the row each (three per row), minus the gaps.
const logoBox =
  "relative grid h-16 min-w-0 flex-[0_1_calc((100%_-_64px)_/_3)] place-items-center text-center max-sm:h-11 max-sm:basis-[calc((100%_-_40px)_/_3)]";

export default function ClientLogos({ lang }: { lang: Lang }) {
  const t = getDict(lang).clients;
  const logos = clientLogos();
  return (
    <section className="border-y border-line bg-surface pt-9 pb-8" aria-labelledby="clients-h">
      <div className={container}>
        <h2 id="clients-h" className={cn(smallCaps, "mt-0 mb-6 text-center tracking-[0.16em] text-ink-muted")}>
          {t.h}
        </h2>
        <ul className="mx-auto my-0 flex max-w-[900px] list-none flex-wrap items-center justify-center gap-x-8 gap-y-4 p-0 max-sm:gap-x-5 max-sm:gap-y-3">
          {logos.length > 0
            ? logos.map((src) => {
                const name = captionFromFile(src);
                return (
                  <li key={src} className={logoBox} title={name}>
                    {/* Shown in each brand's original colours */}
                    <Image
                      src={src}
                      alt={name}
                      className="absolute inset-0 size-full object-contain"
                      width={600}
                      height={200}
                      sizes="(max-width: 640px) 45vw, 200px"
                      unoptimized={src.endsWith(".svg")}
                    />
                  </li>
                );
              })
            : SAMPLE.map((s) => (
                <li key={s.name} className={cn(logoBox, "text-[1.15rem] leading-[1.1] text-[#7b7064]", s.style)}>
                  {s.name}
                </li>
              ))}
        </ul>
        {logos.length === 0 && <p className="mt-[18px] mb-0 text-center text-[0.8rem] text-ink-muted">{t.note}</p>}
      </div>
    </section>
  );
}
