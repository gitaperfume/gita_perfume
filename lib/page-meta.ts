import type { Metadata } from "next";
import { getDict } from "./dictionaries";
import { alternates, href, locales, ogLocale, type Lang } from "./i18n";
import { heroPhoto } from "./media";
import { site } from "./site";

type PageImage = { url: string; alt: string };

type PageMetaInput = {
  lang: Lang;
  /** Path without the language prefix: "/", "/catalog", "/catalog/30ml". */
  path: string;
  title: string;
  description: string;
  /** Preview picture when the link is shared (WhatsApp, Facebook, X). Defaults to the home hero photo. */
  image?: PageImage;
  /** Guides: shared as an article, with its dates. */
  article?: { published: string; updated: string };
};

/**
 * Search and share metadata for one page: title, description, canonical + hreflang, and full Open Graph and
 * Twitter tags. Next.js replaces a parent's openGraph / twitter object instead of merging it, so every page
 * builds the whole set here; otherwise shared links lose their picture and show the home page title.
 */
export function pageMeta({ lang, path, title, description, image, article }: PageMetaInput): Metadata {
  const picture = image ?? defaultImage(lang);
  const images = picture ? [picture] : undefined;
  const common = {
    siteName: site.name,
    locale: ogLocale[lang],
    alternateLocale: locales.filter((l) => l !== lang).map((l) => ogLocale[l]),
    url: href(lang, path),
    title,
    description,
    images,
  };
  return {
    title,
    description,
    alternates: alternates(lang, path),
    openGraph: article
      ? { ...common, type: "article", publishedTime: article.published, modifiedTime: article.updated }
      : { ...common, type: "website" },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** The home hero photo, used by pages without a picture of their own. */
function defaultImage(lang: Lang): PageImage | undefined {
  const url = heroPhoto();
  return url ? { url, alt: getDict(lang).home.heroAlt(site.name) } : undefined;
}
