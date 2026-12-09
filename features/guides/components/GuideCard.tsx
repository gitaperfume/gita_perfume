import Link from "next/link";
import Image from "next/image";
import { getDict } from "@/lib/dictionaries";
import type { Guide } from "@/features/guides/data";
import { readingMinutes } from "@/features/guides/lib";
import { href, type Lang } from "@/lib/i18n";
import { card, guideMeta, linkArrow } from "@/lib/styles";
import { cn } from "@/lib/utils";

export default function GuideCard({ g, lang, headingLevel = 2 }: { g: Guide; lang: Lang; headingLevel?: 2 | 3 }) {
  const t = g[lang];
  const ui = getDict(lang).guides;
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <article
      className={cn(
        card,
        "overflow-hidden transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-[3px] hover:border-[#d6c4a6] hover:shadow-guide",
      )}
    >
      <Link href={href(lang, `/panduan/${g.slug}`)} className="flex h-full flex-col no-underline">
        <span className="relative isolate block aspect-[3/2] overflow-hidden bg-tint">
          <Image
            src={g.cover}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
            style={{ objectPosition: g.coverPos }}
            className="object-cover"
          />
        </span>
        <span className="flex flex-1 flex-col gap-2 px-5 pt-[18px] pb-[22px]">
          <span className={guideMeta}>{ui.minRead(readingMinutes(t))}</span>
          <H className="m-0 text-[1.4rem]">{t.title}</H>
          <span className="flex-1 text-[0.9rem] text-ink-muted">{t.description}</span>
          <span className={cn(linkArrow, "mt-1.5 self-start text-[0.92rem]")}>{ui.read}</span>
        </span>
      </Link>
    </article>
  );
}
