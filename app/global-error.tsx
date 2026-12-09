"use client";

import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import { buttonStyles as b, lead, narrowContainer, section } from "@/lib/styles";

// Shown only when the root layout itself fails, so it renders its own <html> and <body>.
// Plain class strings (no cn()) so tailwind-merge is not shipped to the browser.
// The language is unknown here: Indonesian first, English underneath (like not-found.tsx).
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="id" className={fontVariables}>
      <body>
        <title>Terjadi kesalahan | Gita Perfume Bottle</title>
        <section className={section}>
          <div className={`${narrowContainer} text-center`}>
            <h1>Terjadi kesalahan</h1>
            <p className={lead}>
              Halaman gagal dimuat. Silakan coba lagi.
              <br />
              <span className="text-ink-muted" lang="en">
                Something went wrong. Please try again.
              </span>
            </p>
            <button
              type="button"
              className={`${b.base} ${b.variant.default} ${b.size.default}`}
              onClick={() => retry()}
            >
              Coba lagi / Try again
            </button>
          </div>
        </section>
      </body>
    </html>
  );
}
