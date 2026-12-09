import Image from "next/image";
import { productPhotos } from "@/lib/images";
import BottleArt from "./BottleArt";
import { getDict } from "@/lib/dictionaries";
import type { Lang } from "@/lib/i18n";
import { getCategory, getProduct, productAlt, type Product } from "@/lib/products";
import { waLink } from "@/lib/site";

// Products have no page of their own: the card shows the details and opens WhatsApp with the model name.
// The card's id lets old /products/<slug> links land on it (see middleware.ts).
export default function ProductCard({ p, lang }: { p: Product; lang: Lang }) {
  const t = getDict(lang);
  const photo = productPhotos(p.slug)[0];
  // Words the catalog search matches on, in both languages.
  const search = [
    p.name, p.code, p.sizes.join(" "),
    ...(["id", "en"] as const).flatMap((l) => [getCategory(p.category, l)?.name, getProduct(p.slug, l)?.neck, ...(getProduct(p.slug, l)?.finishes ?? [])]),
    p.badge === "Pre-order" ? "pre-order preorder po" : p.badge === "New" ? "new baru" : "",
  ].filter(Boolean).join(" ");
  return (
    <article className="card product-card" id={p.slug} data-search={search}>
      <a href={waLink(t.wa.product(p.name, p.code))} target="_blank" rel="noopener" className="card-link">
        <div className={photo ? "card-media has-photo" : "card-media"}>
          {photo ? (
            <Image src={photo} alt={productAlt(p, lang)} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px" />
          ) : (
            <BottleArt shape={p.shape} glass={p.glass} cap={p.cap} title={p.name} />
          )}
        </div>
        <div className="card-body">
          <p className="eyebrow">{getCategory(p.category, lang)?.name}{p.badge === "New" && <> · <strong>{t.product.newBadge}</strong></>}</p>
          <h3>{p.name}</h3>
          <p className="muted small">{p.sizes.join(" · ")} — {lang === "id" ? "Min." : "MOQ"} {p.moq}</p>
          <p className="muted small">{p.neck}</p>
          <p className="card-cta">{t.product.quote}</p>
        </div>
      </a>
    </article>
  );
}
