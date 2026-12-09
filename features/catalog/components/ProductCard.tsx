import Image from "next/image";
import { productPhotos } from "@/lib/media";
import BottleArt from "@/features/catalog/components/BottleArt";
import { getDict } from "@/lib/dictionaries";
import type { Lang } from "@/lib/i18n";
import { getCategory, type Product } from "@/features/catalog/data";
import { productAlt } from "@/features/catalog/lib";
import { waLink } from "@/lib/site";

type Props = {
  p: Product;
  lang: Lang;
  /** Words the catalog search matches on (from getSearchIndex). Only set on catalog pages. */
  search?: string;
};

// Products have no page of their own: the card shows the details and opens WhatsApp with the model name.
// The card's id lets old /products/<slug> links land on it (see app/(store)/[lang]/products/[slug]/route.ts).
export default async function ProductCard({ p, lang, search }: Props) {
  const t = getDict(lang);
  const photo = productPhotos(p.slug)[0];
  const category = await getCategory(p.category, lang);
  return (
    <article className="card product-card" id={p.slug} data-search={search}>
      <a href={waLink(t.wa.product(p.name, p.code))} target="_blank" rel="noopener" className="card-link">
        <div className={photo ? "card-media has-photo" : "card-media"}>
          {photo ? (
            <Image
              src={photo}
              alt={productAlt(p, lang)}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
            />
          ) : (
            <BottleArt shape={p.shape} glass={p.glass} cap={p.cap} title={p.name} />
          )}
        </div>
        <div className="card-body">
          <p className="eyebrow">
            {category?.name}
            {p.badge === "New" && (
              <>
                {" "}
                · <strong>{t.product.newBadge}</strong>
              </>
            )}
          </p>
          <h3>{p.name}</h3>
          <p className="muted small">
            {p.sizes.join(" · ")} — {t.product.moqShort} {p.moq}
          </p>
          <p className="muted small">{p.neck}</p>
          <p className="card-cta">{t.product.quote}</p>
        </div>
      </a>
    </article>
  );
}
