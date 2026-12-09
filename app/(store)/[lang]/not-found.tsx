import Link from "next/link";
import { getDict } from "@/lib/dictionaries";
import { defaultLocale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { lead, narrowContainer, section } from "@/lib/styles";
import { cn } from "@/lib/utils";

// Not-found pages get no route params, so this one is in Indonesian (the default language)
// with the English line underneath.
export default function NotFound() {
  const t = getDict(defaultLocale).notFound;
  const en = getDict("en").notFound;
  return (
    <section className={section}>
      <div className={cn(narrowContainer, "text-center")}>
        <h1>{t.h}</h1>
        <p className={lead}>
          {t.p}
          <br />
          <span className="text-ink-muted" lang="en">
            {en.p}
          </span>
        </p>
        <Button asChild>
          <Link href={`/${defaultLocale}/catalog`}>{t.btn}</Link>
        </Button>
      </div>
    </section>
  );
}
