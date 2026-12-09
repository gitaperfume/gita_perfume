"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { isLang, type Lang } from "@/lib/i18n";
import { buttonStyles as b, lead, narrowContainer, section } from "@/lib/styles";

// Error boundaries are Client Components. The copy lives here (not in lib/dictionaries.ts)
// so the whole dictionary is not shipped to the browser for one message. Class names are plain
// strings (no cn()) for the same reason: tailwind-merge stays on the server.
const copy: Record<Lang, { h: string; p: string; retry: string; home: string }> = {
  id: {
    h: "Terjadi kesalahan",
    p: "Halaman ini gagal dimuat. Silakan coba lagi.",
    retry: "Coba lagi",
    home: "Ke beranda",
  },
  en: {
    h: "Something went wrong",
    p: "This page failed to load. Please try again.",
    retry: "Try again",
    home: "Go to home",
  },
};

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  const params = useParams<{ lang: string }>();
  const lang: Lang = isLang(params?.lang) ? params.lang : "id";
  const t = copy[lang];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className={section}>
      <div className={`${narrowContainer} text-center`}>
        <h1>{t.h}</h1>
        <p className={lead}>{t.p}</p>
        <button type="button" className={`${b.base} ${b.variant.default} ${b.size.default}`} onClick={() => retry()}>
          {t.retry}
        </button>{" "}
        <Link href={`/${lang}`} className={`${b.base} ${b.variant.ghost} ${b.size.default}`}>
          {t.home}
        </Link>
      </div>
    </section>
  );
}
