import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import ShopeeIcon from "@/components/ShopeeIcon";
import WaForm from "@/features/enquiry/components/WaForm";
import { buildingPhoto } from "@/lib/media";
import { getDict } from "@/lib/dictionaries";
import { href, isLang } from "@/lib/i18n";
import { getCategories } from "@/features/catalog/data";
import { pageMeta } from "@/lib/page-meta";
import { hoursText, site, waLink, mapsEmbed, mapsLink } from "@/lib/site";
import Faq from "@/components/Faq";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { card, container, eyebrow, lead, narrowContainer, pageHero, section, sectionTight } from "@/lib/styles";
import { cn } from "@/lib/utils";

const contactCard = cn(card, "flex flex-col gap-0.5 px-[22px] py-5 no-underline [overflow-wrap:anywhere]");
const contactLink =
  "transition-[border-color,transform,box-shadow] duration-200 ease-[ease] hover:-translate-y-0.5 hover:border-gold-soft hover:shadow-contact";
const cardTitle = "font-serif text-[1.3rem] leading-[normal] font-semibold";
const formRow = "grid grid-cols-2 gap-4 max-sm:grid-cols-1";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = getDict(lang).meta;
  const photo = buildingPhoto();
  return pageMeta({
    lang,
    path: "/contact",
    title: t.contactTitle,
    description: t.contactDesc(site.name, site.phone, site.email),
    image: photo
      ? { url: photo, alt: getDict(lang).contact.buildingAlt(site.name, site.address.street, site.address.city) }
      : undefined,
  });
}

export default async function ContactPage({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = getDict(lang);
  const c = t.contact;
  const faqs = c.faqs;
  const categories = await getCategories(lang);
  const building = buildingPhoto();
  return (
    <>
      <section className={pageHero}>
        <div className={container}>
          <Breadcrumbs lang={lang} items={[{ href: href(lang, "/contact"), label: t.common.contact }]} />
          <h1>{c.h1}</h1>
          <p className={lead}>{c.lead}</p>
        </div>
      </section>

      <section className={cn(section, sectionTight)}>
        <div className={cn(container, "grid grid-cols-[0.9fr_1.1fr] items-start gap-8 max-md:grid-cols-1")}>
          <div className="grid gap-3.5">
            <a
              className={cn(contactCard, contactLink, "border-[#bfe8cf] bg-[#e8f8ee]")}
              href={waLink(t.wa.default)}
              target="_blank"
              rel="noopener"
            >
              <span className={cn(eyebrow, "text-[#138a43]")}>{c.fastest}</span>
              <strong className={cardTitle}>WhatsApp</strong>
              <span>{site.phone}</span>
            </a>
            <a
              className={cn(
                contactCard,
                contactLink,
                "relative border-[#f3d2c3] bg-[#fdf0ea] pr-[72px] hover:border-[#e9a68c]",
              )}
              href={site.shopee.url}
              target="_blank"
              rel="noopener"
            >
              <span className="absolute top-1/2 right-5 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-shopee text-white">
                <ShopeeIcon size={24} />
              </span>
              <span className={cn(eyebrow, "text-[#c4421f]")}>{c.orderOnline}</span>
              <strong className={cardTitle}>{c.shopee}</strong>
              <span>shopee.co.id/{site.shopee.handle}</span>
            </a>
            <a className={cn(contactCard, contactLink)} href={`mailto:${site.email}`}>
              <span className={eyebrow}>{c.email}</span>
              <strong className={cardTitle}>{site.email}</strong>
            </a>
            <div className={contactCard}>
              <span className={eyebrow}>{c.showroom}</span>
              <strong className={cardTitle}>{site.address.street}</strong>
              <span>
                {site.address.city} {site.address.postalCode}, Indonesia
              </span>
              <span className="text-[0.9rem] text-ink-muted">{hoursText(lang)}</span>
              <span className="text-[0.9rem] text-ink-muted">{c.mapsListed(site.googleMaps.name)}</span>
            </div>
            <div className="grid gap-2">
              <iframe
                className="aspect-[16/10] w-full rounded-card border-0 bg-[#f1eadf]"
                src={mapsEmbed}
                title={c.mapTitle(site.name, site.address.street, site.address.city)}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
              <a className="text-[0.9rem] underline" href={mapsLink} target="_blank" rel="noopener">
                {c.openMaps}
              </a>
            </div>
            {building && (
              <figure className="m-0 grid gap-2.5">
                <div className="relative aspect-[15/14] overflow-hidden rounded-card bg-tint">
                  <Image
                    src={building}
                    alt={c.buildingAlt(site.name, site.address.street, site.address.city)}
                    fill
                    sizes="(max-width: 860px) 100vw, 520px"
                    className="object-cover"
                  />
                </div>
                <figcaption className="grid gap-0.5">
                  <strong>{c.buildingH}</strong>
                  <span className="text-[0.9rem] text-ink-muted">{c.buildingP}</span>
                </figcaption>
              </figure>
            )}
          </div>

          <WaForm
            className={cn(card, "grid gap-4 p-[clamp(20px,4vw,36px)]")}
            aria-labelledby="form-h"
            number={site.whatsapp}
            greeting={t.wa.default}
            labels={{
              name: c.name,
              company: c.company,
              phone: c.phone,
              email: c.emailLabel,
              category: c.interest,
              qty: c.qty,
              message: c.message,
            }}
          >
            <h2 id="form-h" className="m-0 text-[1.9rem]">
              {c.formH}
            </h2>
            <div className={formRow}>
              <Label>
                {c.name}
                <Input name="name" autoComplete="name" required />
              </Label>
              <Label>
                {c.company}
                <Input name="company" autoComplete="organization" />
              </Label>
            </div>
            <div className={formRow}>
              <Label>
                {c.phone}
                <Input name="phone" type="tel" autoComplete="tel" required />
              </Label>
              <Label>
                {c.emailLabel}
                <Input name="email" type="email" autoComplete="email" />
              </Label>
            </div>
            <div className={formRow}>
              <Label>
                {c.interest}
                <NativeSelect name="category" defaultValue="">
                  <option value="" disabled>
                    {c.chooseCat}
                  </option>
                  {categories.map((c) => (
                    <option key={c.slug}>{c.name}</option>
                  ))}
                </NativeSelect>
              </Label>
              <Label>
                {c.qty}
                <NativeSelect name="qty" defaultValue="">
                  <option value="" disabled>
                    {c.chooseRange}
                  </option>
                  {c.qtyOptions.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </NativeSelect>
              </Label>
            </div>
            <Label>
              {c.message}
              <Textarea name="message" rows={5} placeholder={c.messagePh} />
            </Label>
            <Button type="submit" className="justify-self-start max-sm:justify-self-stretch">
              {c.send}
            </Button>
            <p className="text-[0.9rem] text-ink-muted">{c.formNote}</p>
          </WaForm>
        </div>
      </section>

      <section className={cn(section, "bg-tint")} aria-labelledby="faq-h">
        <div className={narrowContainer}>
          <h2 id="faq-h">{c.faqH}</h2>
          <Faq items={faqs} />
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: lang,
          mainEntity: faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        }}
      />
    </>
  );
}
