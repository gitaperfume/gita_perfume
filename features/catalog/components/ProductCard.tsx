import Link from "next/link";
import Image from "next/image";
import { productPhotos } from "@/lib/media";
import BottleArt from "@/features/catalog/components/BottleArt";
import { getDict } from "@/lib/dictionaries";
import { href, type Lang } from "@/lib/i18n";
import { getCategory, type Product } from "@/features/catalog/data";
import { productAlt } from "@/features/catalog/lib";

type Props = {
  p: Product;
  lang: Lang;
  /** Words the catalog search matches on (from getSearchIndex). Only set on catalog pages. */
  search?: string;
};

export default async function ProductCard({ p, lang, search }: Props) {
  const photo = productPhotos(p.slug)[0];
  const category = await getCategory(p.category, lang);
  return (
    <article className="card product-card" data-search={search}>
      <Link href={href(lang, `/products/${p.slug}`)} className="card-link">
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
                · <strong>{getDict(lang).product.newBadge}</strong>
              </>
            )}
          </p>
          <h3>{p.name}</h3>
          <p className="muted small">
            {p.sizes.join(" · ")} — {getDict(lang).product.moqShort} {p.moq}
          </p>
        </div>
      </Link>
    </article>
  );
}
