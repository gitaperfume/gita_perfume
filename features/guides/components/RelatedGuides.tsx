import Link from "next/link";
import GuideCard from "@/features/guides/components/GuideCard";
import type { Guide } from "@/features/guides/data";
import { getDict } from "@/lib/dictionaries";
import { href, type Lang } from "@/lib/i18n";
import { container, guideGrid, linkArrow, section, sectionHead } from "@/lib/styles";
import { cn } from "@/lib/utils";

type Props = { lang: Lang; guides: Guide[]; title?: string };

/**
 * Guide cards under a catalog, category or size page, so the pages we want to rank link to the articles that
 * explain them (and Google sees the two belong together). Renders nothing when there are no guides.
 */
export default function RelatedGuides({ lang, guides, title }: Props) {
  if (guides.length === 0) return null;
  const ui = getDict(lang).guides;
  return (
    <section className={cn(section, "bg-tint")} aria-labelledby="related-guides-h">
      <div className={container}>
        <div className={sectionHead}>
          <h2 id="related-guides-h">{title ?? ui.relatedH}</h2>
          <Link href={href(lang, "/panduan")} className={linkArrow}>
            {ui.allGuides}
          </Link>
        </div>
        <div className={guideGrid}>
          {guides.slice(0, 3).map((g) => (
            <GuideCard key={g.slug} g={g} lang={lang} headingLevel={3} />
          ))}
        </div>
      </div>
    </section>
  );
}
