import Image from "next/image";
import { productPhotos } from "@/lib/media";
import BottleArt from "@/features/catalog/components/BottleArt";
import { getDict } from "@/lib/dictionaries";
import type { Lang } from "@/lib/i18n";
import { getCategory, type Product } from "@/features/catalog/data";
import { productAlt } from "@/features/catalog/lib";
import { waLink } from "@/lib/site";
import { card, eyebrow } from "@/lib/styles";
import { cn } from "@/lib/utils";

type Props = {
  p: Product;
  lang: Lang;
  /** Words the catalog search matches on (from getSearchIndex). Only set on catalog pages. */
  search?: string;
};

// Products have no page of their own: the card shows the details and opens WhatsApp with the model name.
// The card's id lets old /products/<slug> links land on it (see app/(store)/[lang]/products/[slug]/route.ts);
// it is then highlighted with :target, and scroll-mt keeps it clear of the sticky header.
export default async function ProductCard({ p, lang, search }: Props) {
  const t = getDict(lang);
  const photo = productPhotos(p.slug)[0];
  const category = await getCategory(p.category, lang);
  return (
    <article
      className={cn(
        card,
        "scroll-mt-[110px] overflow-hidden transition-[transform,box-shadow] duration-200 hover:-translate-y-[3px] hover:shadow-card target:outline-2 target:outline-offset-2 target:outline-gold-soft",
      )}
      id={p.slug}
      data-search={search}
    >
      <a
        href={waLink(t.wa.product(p.name, p.code))}
        target="_blank"
        rel="noopener"
        className="block h-full no-underline"
      >
        {photo ? (
          <div className="product-shot relative isolate aspect-[4/5] overflow-hidden">
            <Image
              src={photo}
              alt={productAlt(p, lang)}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
              className="photo-grade"
            />
          </div>
        ) : (
          <div className="grid aspect-[4/5] place-items-center bg-[linear-gradient(180deg,#f6efe3,#ece2d2)] p-[12%]">
            <BottleArt shape={p.shape} glass={p.glass} cap={p.cap} title={p.name} className="size-full" />
          </div>
        )}
        <div className="px-[18px] pt-4 pb-5 max-sm:px-3 max-sm:pt-3 max-sm:pb-4">
          <p className={cn(eyebrow, "mb-[0.3em] text-[0.68rem]")}>
            {category?.name}
            {p.badge === "New" && (
              <>
                {" "}
                · <strong>{t.product.newBadge}</strong>
              </>
            )}
          </p>
          <h3 className="mt-0 mb-[0.25em] text-[1.25rem] max-sm:text-[1.08rem]">{p.name}</h3>
          <p className="text-[0.9rem] text-ink-muted">
            {p.sizes.join(" · ")} — {t.product.moqShort} {p.moq}
          </p>
          <p className="-mt-[0.6em] text-[0.9rem] text-ink-muted">{p.neck}</p>
          <p className="m-0 text-[0.88rem] font-semibold text-gold after:content-['_→']">{t.product.quote}</p>
        </div>
      </a>
    </article>
  );
}
