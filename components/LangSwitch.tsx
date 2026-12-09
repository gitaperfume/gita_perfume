"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { langLabel, locales, rememberLang, type Lang } from "@/lib/i18n";

// Plain strings (no cn()) so tailwind-merge is not shipped to the browser for this client component.
const opt =
  "grid h-[30px] min-w-[38px] place-items-center rounded-full px-2.5 text-[0.8rem] font-semibold tracking-[0.08em] no-underline transition-[background,color] duration-200 ease-[ease]";

/**
 * ID | EN switch. Each option is a plain link to the same page in the other language (crawlable),
 * and clicking it remembers the choice in a cookie so "/" opens in that language next time.
 */
export default function LangSwitch({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname() || `/${lang}`;
  const rest = pathname.replace(/^\/(id|en)(?=\/|$)/, "");
  return (
    <nav className="inline-flex items-center rounded-full border border-line bg-surface p-[3px]" aria-label={label}>
      {locales.map((l) =>
        l === lang ? (
          <span key={l} className={`${opt} bg-ink text-[#f1e3c6]`} aria-current="true" title={langLabel[l].name}>
            {langLabel[l].short}
          </span>
        ) : (
          <Link
            key={l}
            href={`/${l}${rest}`}
            hrefLang={l}
            lang={l}
            className={`${opt} text-ink-muted hover:text-gold`}
            title={langLabel[l].name}
            aria-label={langLabel[l].name}
            onClick={() => rememberLang(l)}
          >
            {langLabel[l].short}
          </Link>
        ),
      )}
    </nav>
  );
}
