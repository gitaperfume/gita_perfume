import { cacheLife } from "next/cache";
import Link from "next/link";
import { getDict } from "@/lib/dictionaries";
import { href, type Lang } from "@/lib/i18n";
import { getCategories } from "@/features/catalog/data";
import { sizePages } from "@/features/catalog/lib";
import { container, smallCaps } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { hoursText, navFor, site, waLink } from "@/lib/site";
import { BrandText } from "./Header";
import ShopeeIcon from "./ShopeeIcon";

const heading = cn(smallCaps, "mt-0 mb-3.5 text-gold-light");
const list = "m-0 grid list-none gap-2 p-0";
const link = "no-underline hover:text-white";

export default async function Footer({ lang }: { lang: Lang }) {
  const d = getDict(lang);
  const t = d.footer;
  const categories = await getCategories(lang);
  const nav = navFor(lang);
  return (
    <footer className="bg-[#17130f] pt-16 pb-6 text-[0.95rem] text-[#d8cdbd]">
      <div
        className={cn(container, "grid grid-cols-[1.4fr_1fr_1fr_1.2fr] gap-8 max-lg:grid-cols-2 max-sm:grid-cols-1")}
      >
        <div>
          <BrandText as="p" onDark className="mb-2.5 text-white" />
          <p className="text-[#a3978a]">{t.blurb(d.meta.tagline)}</p>
        </div>
        <div>
          <h2 className={heading}>{t.products}</h2>
          <ul className={list}>
            {categories.map((c) => (
              <li key={c.slug}>
                <Link href={href(lang, `/catalog/${c.slug}`)} className={link}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
          <h2 className={cn(heading, "mt-7")}>{t.sizes}</h2>
          <ul className={list}>
            {sizePages.map((s) => (
              <li key={s.slug}>
                <Link href={href(lang, `/catalog/${s.slug}`)} className={link}>
                  {d.home.sizeLink(s.n)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className={heading}>{t.company}</h2>
          <ul className={list}>
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className={link}>
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <address className="not-italic">
          <h2 className={heading}>{t.contact}</h2>
          <p>
            {site.address.street}
            <br />
            {site.address.city} {site.address.postalCode}, Indonesia
          </p>
          <p>
            <a href={waLink(d.wa.default)} target="_blank" rel="noopener" className={link}>
              WhatsApp {site.phone}
            </a>
            <br />
            <a href={`mailto:${site.email}`} className={link}>
              {site.email}
            </a>
          </p>
          <p>
            <a
              className={cn(
                link,
                "inline-flex items-center gap-2 rounded-full border border-[#d6b68066] px-3.5 py-1.5 text-[#e8dccb] transition-[border-color,color,background] duration-200 ease-[ease] hover:border-shopee hover:bg-[#ee4d2d22]",
              )}
              href={site.shopee.url}
              target="_blank"
              rel="noopener"
            >
              <ShopeeIcon size={16} /> {t.shopee}
            </a>
          </p>
          <p className="text-[#a3978a]">{hoursText(lang)}</p>
        </address>
      </div>
      <div
        className={cn(
          container,
          "mt-10 flex flex-wrap justify-between gap-3 border-t border-[#ffffff1a] pt-5 text-[0.85rem]",
        )}
      >
        <span>
          © <CurrentYear /> {t.rights(site.name)}
        </span>
      </div>
    </footer>
  );
}

/** The year changes at runtime, so it is cached (refreshed daily) instead of fixed at build time. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
