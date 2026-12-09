import Link from "next/link";
import { Button } from "@/components/ui/button";
import { logoFile } from "@/lib/media";
import { getDict } from "@/lib/dictionaries";
import { href, type Lang } from "@/lib/i18n";
import { container } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { navFor, site, waLink } from "@/lib/site";
import LangSwitch from "./LangSwitch";
import MobileMenu from "./MobileMenu";

export default function Header({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const c = t.common;
  const nav = navFor(lang);
  const logo = logoFile();
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/92 backdrop-blur-[8px]">
      <div className={cn(container, "flex h-18 items-center justify-between max-md:h-16")}>
        <Link
          href={href(lang, "/")}
          className="flex items-center gap-2.5 no-underline"
          aria-label={c.homeAria(site.name)}
        >
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" className="h-10 w-auto" height={40} />
          ) : (
            <span
              className="grid size-[38px] place-items-center rounded-full bg-ink font-serif text-[1.35rem] leading-[normal] font-semibold text-[#f1e3c6] max-sm:size-[34px]"
              aria-hidden="true"
            >
              G
            </span>
          )}
          <BrandText />
        </Link>
        <div className="flex items-center gap-5 max-md:gap-2.5">
          <nav aria-label={c.mainNav} className="flex items-center gap-7 max-nav:hidden">
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="text-[0.98rem] font-medium whitespace-nowrap no-underline hover:text-gold"
              >
                {n.label}
              </Link>
            ))}
            <Button asChild size="sm">
              <a href={waLink(t.wa.quote)} target="_blank" rel="noopener">
                {c.getQuote}
              </a>
            </Button>
          </nav>
          <LangSwitch lang={lang} label={c.language} />
          {/* Opens without JavaScript; closes itself after navigation */}
          <MobileMenu label={c.openMenu}>
            <nav
              aria-label={c.mobileNav}
              className="fixed inset-x-0 top-18 flex flex-col border-b border-line bg-cream px-gutter pt-2 pb-6 shadow-[0_20px_30px_-20px_#0003] max-md:top-16"
            >
              {nav.map((n) => (
                <Link
                  key={n.href}
                  href={n.href}
                  className="border-b border-line py-3.5 font-serif text-[1.4rem] leading-[normal] font-semibold no-underline"
                >
                  {n.label}
                </Link>
              ))}
              <Button asChild className="mt-5">
                <a href={waLink(t.wa.quote)} target="_blank" rel="noopener">
                  {c.getQuoteWa}
                </a>
              </Button>
            </nav>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}

/** "Gita Perfume Bottle" word mark. Also used in the footer, with a lighter gold on the dark background. */
export function BrandText({
  as: Tag = "span",
  className,
  onDark,
}: {
  as?: "span" | "p";
  className?: string;
  onDark?: boolean;
}) {
  return (
    <Tag
      className={cn(
        "m-0 font-serif text-[1.4rem] leading-[normal] font-semibold tracking-[0.01em] max-sm:text-[1.2rem]",
        className,
      )}
    >
      {/* --gold is only 2.8:1 on the dark footer; the light gold is 9.6:1 */}
      Gita{" "}
      <em className={cn("font-serif-italic font-medium italic", onDark ? "text-gold-light" : "text-gold")}>
        Perfume Bottle
      </em>
    </Tag>
  );
}
