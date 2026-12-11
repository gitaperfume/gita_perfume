import { getDict } from "./dictionaries";
import { hoursLabel, openingHoursSpec, type OpeningHours } from "./hours";
import { href, type Lang } from "./i18n";

// Central business info. Everything marked PLACEHOLDER must be confirmed by the client.
const shopeeUrl = "https://shopee.co.id/gifanbotolgrosir";
// Stable link to the Google Business Profile (cid = the place id of the share link maps.app.goo.gl/XmP2Etc3jmF9wZyq6).
const googleMapsUrl = "https://maps.google.com/?cid=9839572336848811611";

export const site = {
  name: "Gita Perfume Bottle",
  shortName: "Gita",
  tagline: "Perfume bottles & packaging, made to order",
  // Real domain goes in NEXT_PUBLIC_SITE_URL at launch. Until then, use the Vercel URL
  // so canonical links, sitemap and social previews point at a page that exists.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "https://gitaperfume.vercel.app"),
  // Search engines may index the PRODUCTION deployment only. Vercel preview builds (one per PR)
  // and local dev stay noindex so duplicates never reach Google.
  // Set NEXT_PUBLIC_ALLOW_INDEXING=0 in Vercel to hide production too.
  allowIndexing: process.env.VERCEL_ENV === "production" && process.env.NEXT_PUBLIC_ALLOW_INDEXING !== "0",
  phone: "+62 813-6666-5402",
  whatsapp: "6281366665402", // digits only, for wa.me links
  email: "gitaperfume@gmail.com",
  address: {
    street: "Jl. KH. Hasyim Ashari No. 137",
    city: "Jakarta Pusat",
    region: "DKI Jakarta",
    postalCode: "10140",
    country: "ID",
  },
  // The only place opening hours are written. Keep them the same as the Google Business Profile.
  hours: { from: "Mo", to: "Su", opens: "08:00", closes: "20:00" } as OpeningHours,
  founded: "2015", // PLACEHOLDER
  // Shown to Google as a price hint. The site lists no prices, so only the currency is given.
  priceRange: "Rp",
  shopee: {
    url: shopeeUrl,
    handle: "gifanbotolgrosir",
  },
  // The shop's Google Business Profile. Its name differs from site.name; keep it as is (the reviews and the local
  // ranking belong to it). The website names it as an alternate name so Google links the two.
  googleMaps: {
    name: "Gita Parfume Jakarta",
    url: googleMapsUrl,
    embed:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3966.7354150978995!2d106.8010317!3d-6.166175900000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69f7d6e75c1b41%3A0x888d2ee877a2365b!2sGita%20Parfume%20Jakarta!5e0!3m2!1sid!2sid!4v1797022325681!5m2!1sid!2sid",
    geo: { latitude: -6.1661759, longitude: 106.8010317 },
  },
  // Official profiles, used for JSON-LD sameAs. Add Instagram / TikTok here once the client shares them.
  socials: {
    shopee: shopeeUrl,
    googleMaps: googleMapsUrl,
  } as Record<string, string>,
};

/** Main navigation for one language: localized href + label. */
export function navFor(lang: Lang) {
  const c = getDict(lang).common;
  return [
    { href: href(lang, "/"), label: c.home },
    { href: href(lang, "/catalog"), label: c.catalog },
    { href: href(lang, "/panduan"), label: c.guides },
    { href: href(lang, "/about"), label: c.about },
    { href: href(lang, "/contact"), label: c.contact },
  ];
}

/** The shop on Google Maps (its Business Profile, with reviews), as a link and as an embeddable map. */
export const mapsLink = site.googleMaps.url;
export const mapsEmbed = site.googleMaps.embed;

/** WhatsApp chat link with a pre-filled message (defaults to a general enquiry in Indonesian). */
export function waLink(text?: string) {
  const msg = text ?? getDict("id").wa.default;
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;
}

/** Stable id of the business in structured data, so every page's JSON-LD points at one entity. */
export const businessId = `${site.url}/#business`;

/**
 * The shop as a schema.org Store (a LocalBusiness), for Google's local results:
 * name, Jakarta Pusat address, phone, map link and opening hours.
 */
export function businessLd(lang: Lang, description: string, media: { image?: string; logo?: string } = {}) {
  const abs = (p?: string) => (p ? `${site.url}${p}` : undefined);
  return {
    "@context": "https://schema.org",
    "@type": "Store",
    "@id": businessId,
    name: site.name,
    alternateName: site.googleMaps.name,
    url: `${site.url}/${lang}`,
    description,
    ...(media.image ? { image: abs(media.image) } : {}),
    ...(media.logo ? { logo: abs(media.logo) } : {}),
    email: site.email,
    telephone: site.phone,
    priceRange: site.priceRange,
    foundingDate: site.founded,
    openingHours: openingHoursSpec(site.hours),
    hasMap: mapsLink,
    geo: { "@type": "GeoCoordinates", ...site.googleMaps.geo },
    areaServed: { "@type": "Country", name: "Indonesia" },
    knowsAbout: ["botol parfum", "botol spray parfum", "botol parfum kaca", "tutup botol parfum", "perfume bottles"],
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    sameAs: Object.values(site.socials),
  };
}

/** Opening hours as shown on the page, in the page language. */
export const hoursText = (lang: Lang) => hoursLabel(site.hours, lang);
